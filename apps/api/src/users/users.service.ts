import { randomUUID } from "node:crypto";
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import { ROLE_PERMISSIONS } from "../auth/role-permissions.js";
import { SessionsService } from "../auth/sessions.service.js";
import { emptyToNull } from "../common/empty-to-null.js";
import { Prisma, Role, UserHistoryEventType } from "../generated/prisma/client.js";
import { ImageProcessingService } from "../images/image-processing.service.js";
import { InvitesService } from "../invites/invites.service.js";
import { PrismaService } from "../prisma/prisma.service.js";
import { OBJECT_STORAGE, type ObjectStorage } from "../storage/object-storage.js";
import { CreateUserInput } from "./dto/create-user.input.js";
import { UpdateMyProfileInput } from "./dto/update-my-profile.input.js";
import { UpdateMyUiSettingsInput } from "./dto/update-my-ui-settings.input.js";
import { UpdateUserInput } from "./dto/update-user.input.js";
import { UserObject } from "./dto/user.object.js";
import { UserHistoryEventObject } from "./dto/user-history-event.object.js";
import { UsersListInput, UsersListStatus } from "./dto/users-list.input.js";
import { UsersPageObject } from "./dto/users-page.object.js";
import { formatUserHistoryName } from "./format-user-history-name.js";
import { filterPermissionsBeyondRole } from "./user-permissions.js";

const userSelect = {
  id: true,
  email: true,
  firstName: true,
  middleName: true,
  lastName: true,
  birthDate: true,
  phone: true,
  telegram: true,
  whatsapp: true,
  maxAccount: true,
  jobTitle: true,
  avatarKey: true,
  themeMode: true,
  density: true,
  role: true,
  isActive: true,
  archivedAt: true,
} satisfies Prisma.UserSelect;

const userObjectSelect = {
  ...userSelect,
  passwordHash: true,
  createdAt: true,
  updatedAt: true,
  userInvites: {
    where: { usedAt: null, revokedAt: null },
    orderBy: { createdAt: "desc" },
    take: 1,
    select: {
      expiresAt: true,
    },
  },
} satisfies Prisma.UserSelect;

type UserObjectRow = Prisma.UserGetPayload<{ select: typeof userObjectSelect }>;

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);
  constructor(
    private readonly prisma: PrismaService,
    private readonly sessionsService: SessionsService,
    @Inject(OBJECT_STORAGE) private readonly storage: ObjectStorage,
    private readonly imageProcessingService: ImageProcessingService,
    private readonly invitesService: InvitesService,
  ) {}

  private static readonly AVATAR_MIME: Record<string, string> = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
  };

  private async requireUser(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: userSelect,
    });
    if (!user) {
      throw new NotFoundException(`Пользователь с id ${userId} не найден`);
    }
    return user;
  }

  private async requireActiveUser(userId: string) {
    const user = await this.requireUser(userId);
    if (!user.isActive) {
      throw new UnauthorizedException("Пользователь не активен");
    }
    return user;
  }

  private async assertCanDemoteAdmin(user: { role: Role; isActive: boolean }): Promise<void> {
    if (user.role !== Role.ADMINISTRATOR || !user.isActive) {
      return;
    }
    const activeAdmins = await this.prisma.user.count({
      where: { role: Role.ADMINISTRATOR, isActive: true },
    });
    if (activeAdmins <= 1) {
      throw new ForbiddenException("Нельзя снять или разжаловать последнего администратора");
    }
  }

  private async assertEmailAvailable(email: string, exceptUserId?: string): Promise<void> {
    const existing = await this.prisma.user.findUnique({
      where: { email: email.toLowerCase() },
      select: { id: true },
    });
    if (existing && existing.id !== exceptUserId) {
      throw new ConflictException("Пользователь с таким email уже существует");
    }
  }

  private toUserObject({ passwordHash, userInvites, ...user }: UserObjectRow): UserObject {
    return {
      ...user,
      inviteStatus: this.invitesService.resolveInviteStatus({ passwordHash, userInvites }),
    };
  }

  private async syncPermissions(
    tx: Prisma.TransactionClient,
    userId: string,
    input: UpdateUserInput,
    role: Role,
  ): Promise<void> {
    if (input.extraPermissions !== undefined) {
      const permissionsBeyondRole = filterPermissionsBeyondRole(role, input.extraPermissions);
      await tx.userPermission.deleteMany({ where: { userId } });
      if (permissionsBeyondRole.length > 0) {
        await tx.userPermission.createMany({
          data: permissionsBeyondRole.map((permission) => ({ userId, permission })),
        });
      }
      return;
    }
    if (input.role !== undefined) {
      await tx.userPermission.deleteMany({
        where: { userId, permission: { in: ROLE_PERMISSIONS[role] } },
      });
    }
  }

  async findMany(): Promise<UserObject[]> {
    const users = await this.prisma.user.findMany({
      select: userObjectSelect,
      orderBy: {
        createdAt: "desc",
      },
    });
    return users.map((user) => this.toUserObject(user));
  }

  async findPage({
    page,
    pageSize,
    role,
    status,
    search,
  }: Pick<
    UsersListInput,
    "page" | "pageSize" | "role" | "status" | "search"
  >): Promise<UsersPageObject> {
    const where: Prisma.UserWhereInput = {
      archivedAt: status === UsersListStatus.ARCHIVED ? { not: null } : null,
    };
    if (role) where.role = role;
    if (status === UsersListStatus.ACTIVE || status === UsersListStatus.INACTIVE) {
      where.isActive = status === UsersListStatus.ACTIVE;
    }
    const needle = search?.trim();
    if (needle) {
      const words = needle.split(/\s+/);
      const contains = (value: string) => ({
        contains: value.replace(/[\\%_]/g, "\\$&"),
        mode: "insensitive" as const,
      });
      where.OR = [
        { email: contains(needle) },
        {
          AND: words.map((word) => ({
            OR: [
              { lastName: contains(word) },
              { firstName: contains(word) },
              { middleName: contains(word) },
            ],
          })),
        },
      ];
    }

    const [rows, total] = await this.prisma.$transaction(
      [
        this.prisma.user.findMany({
          where,
          select: userObjectSelect,
          orderBy: [{ createdAt: "desc" }, { id: "desc" }],
          skip: (page - 1) * pageSize,
          take: pageSize,
        }),
        this.prisma.user.count({ where }),
      ],
      { isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead },
    );
    return {
      items: rows.map((row) => this.toUserObject(row)),
      total,
    };
  }

  async findHistory(userId: string): Promise<UserHistoryEventObject[]> {
    await this.requireUser(userId);
    const events = await this.prisma.userHistoryEvent.findMany({
      where: { subjectUserId: userId },
      orderBy: {
        createdAt: "desc",
      },

      select: {
        id: true,
        createdAt: true,
        type: true,
        actorUserId: true,
        actor: {
          select: {
            lastName: true,
            firstName: true,
            middleName: true,
          },
        },
        previousRole: true,
        newRole: true,
      },
    });

    return events.map(({ actor, ...event }) => {
      return {
        ...event,
        actorName: formatUserHistoryName(actor),
      };
    });
  }

  async create(createUserInput: CreateUserInput): Promise<UserObject> {
    const extraPermissions = new Set(createUserInput.extraPermissions ?? []);
    const permissionsBeyondRole = filterPermissionsBeyondRole(
      createUserInput.role,
      Array.from(extraPermissions),
    );

    const email = createUserInput.email.toLowerCase();
    await this.assertEmailAvailable(email);

    const { user, rawToken } = await this.prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: {
          email,
          firstName: createUserInput.firstName,
          lastName: createUserInput.lastName,
          middleName: emptyToNull(createUserInput.middleName),
          birthDate: createUserInput.birthDate ?? null,
          phone: emptyToNull(createUserInput.phone),
          telegram: emptyToNull(createUserInput.telegram),
          whatsapp: emptyToNull(createUserInput.whatsapp),
          maxAccount: emptyToNull(createUserInput.maxAccount),
          jobTitle: emptyToNull(createUserInput.jobTitle),
          role: createUserInput.role,
          isActive: true,
          passwordHash: null,
          permissions: {
            create: permissionsBeyondRole.map((permission) => ({ permission })),
          },
        },
        select: { id: true },
      });
      const rawToken = await this.invitesService.createInvite(tx, created.id);
      const user = await tx.user.findUniqueOrThrow({
        where: { id: created.id },
        select: userObjectSelect,
      });
      return { user, rawToken };
    });

    try {
      await this.invitesService.sendInvite(user, rawToken);
    } catch (error) {
      this.logger.error(
        `Failed to send invite for user ${user.id}`,
        error instanceof Error ? error.stack : String(error),
      );
    }
    return this.toUserObject(user);
  }

  async deactivate(userId: string, actorUserId: string): Promise<UserObject> {
    const existingUser = await this.requireUser(userId);

    if (actorUserId === existingUser.id) {
      throw new ForbiddenException("Нельзя деактивировать самого себя");
    }

    await this.assertCanDemoteAdmin(existingUser);

    const updatedUser = await this.prisma.$transaction(async (tx) => {
      await this.invitesService.revokeOpenInvites(tx, userId);
      const { count } = await tx.user.updateMany({
        where: {
          id: userId,
          isActive: true,
        },
        data: {
          isActive: false,
        },
      });
      if (count === 1) {
        await tx.userHistoryEvent.create({
          data: {
            subjectUserId: userId,
            actorUserId,
            type: UserHistoryEventType.DEACTIVATED,
          },
        });
      }
      return tx.user.findUniqueOrThrow({
        where: { id: userId },
        select: userObjectSelect,
      });
    });

    await this.sessionsService.revokeAllSessions(userId);
    return this.toUserObject(updatedUser);
  }

  async activate(userId: string, actorUserId: string): Promise<UserObject> {
    await this.requireUser(userId);
    const updatedUser = await this.prisma.$transaction(async (tx) => {
      const { count } = await tx.user.updateMany({
        where: {
          id: userId,
          isActive: false,
          archivedAt: null,
        },
        data: {
          isActive: true,
        },
      });
      if (count === 1) {
        await tx.userHistoryEvent.create({
          data: {
            subjectUserId: userId,
            actorUserId,
            type: UserHistoryEventType.ACTIVATED,
          },
        });
      }
      const updated = await tx.user.findUniqueOrThrow({
        where: { id: userId },
        select: { ...userObjectSelect, archivedAt: true },
      });

      if (updated.archivedAt !== null) {
        throw new ForbiddenException("Сначала восстановите пользователя из архива");
      }

      return updated;
    });
    return this.toUserObject(updatedUser);
  }

  async update(userId: string, input: UpdateUserInput, actorUserId: string): Promise<UserObject> {
    const user = await this.requireUser(userId);

    if (input.role !== undefined && input.role !== Role.ADMINISTRATOR) {
      await this.assertCanDemoteAdmin(user);
    }

    const data: Prisma.UserUncheckedUpdateInput = {};

    if (input.email !== undefined) {
      const normalized = input.email.toLowerCase();
      if (normalized !== user.email) {
        await this.assertEmailAvailable(normalized, userId);
      }
      data.email = normalized;
    }

    if (input.firstName !== undefined) data.firstName = input.firstName;
    if (input.lastName !== undefined) data.lastName = input.lastName;
    if (input.middleName !== undefined) data.middleName = emptyToNull(input.middleName);
    if (input.role !== undefined) data.role = input.role;
    if (input.birthDate !== undefined) data.birthDate = input.birthDate;
    if (input.phone !== undefined) data.phone = emptyToNull(input.phone);
    if (input.telegram !== undefined) data.telegram = emptyToNull(input.telegram);
    if (input.whatsapp !== undefined) data.whatsapp = emptyToNull(input.whatsapp);
    if (input.maxAccount !== undefined) data.maxAccount = emptyToNull(input.maxAccount);
    if (input.jobTitle !== undefined) data.jobTitle = emptyToNull(input.jobTitle);

    const updatedUser = await this.prisma.$transaction(async (tx) => {
      const updated = await tx.user.update({
        where: input.role === undefined ? { id: userId } : { id: userId, role: user.role },
        data,
        select: userObjectSelect,
      });

      await this.syncPermissions(tx, userId, input, updated.role);
      if (input.role !== undefined && user.role !== updated.role) {
        await tx.userHistoryEvent.create({
          data: {
            type: UserHistoryEventType.ROLE_CHANGED,
            subjectUserId: userId,
            actorUserId: actorUserId,
            previousRole: user.role,
            newRole: updated.role,
          },
        });
      }

      return updated;
    });

    return this.toUserObject(updatedUser);
  }

  async uploadAvatar(
    userId: string,
    file: Express.Multer.File | undefined,
  ): Promise<{ avatarUrl: string }> {
    if (!file) throw new BadRequestException("Файл не предоставлен");
    if (!UsersService.AVATAR_MIME[file.mimetype])
      throw new BadRequestException(
        "Недопустимый формат файла. Допустимые форматы: PNG, WebP, JPG.",
      );
    if (file.size > 10 * 1024 * 1024)
      throw new BadRequestException("Файл слишком большой. Максимальный размер: 10 МБ.");

    const processed = await this.imageProcessingService.processImage(file.buffer, "avatar");

    const user = await this.requireUser(userId);
    const key = `avatars/${userId}/${randomUUID()}.${processed.extension}`;

    await this.storage.put({
      key,
      body: processed.buffer,
      contentType: processed.contentType,
    });

    await this.prisma.user.update({
      where: { id: userId },
      data: { avatarKey: key },
    });

    if (user.avatarKey) {
      try {
        await this.storage.delete(user.avatarKey);
      } catch (error) {
        this.logger.error(`Failed to delete old avatar: ${error}`);
      }
    }
    return { avatarUrl: this.storage.getPublicUrl(key) };
  }

  getAvatarUrl(avatarKey: string | null | undefined): string | null {
    if (!avatarKey) return null;
    return this.storage.getPublicUrl(avatarKey);
  }

  async findMyProfile(userId: string): Promise<UserObject> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: userObjectSelect,
    });
    if (!user?.isActive) throw new UnauthorizedException("Пользователь не активен");
    return this.toUserObject(user);
  }

  async updateMyProfile(userId: string, input: UpdateMyProfileInput): Promise<UserObject> {
    const user = await this.requireActiveUser(userId);
    return await this.update(user.id, input, userId);
  }

  async updateMyUiSettings(userId: string, input: UpdateMyUiSettingsInput): Promise<UserObject> {
    const user = await this.requireActiveUser(userId);

    const updatedUser = await this.prisma.user.update({
      where: { id: user.id },
      data: input,
      select: userObjectSelect,
    });
    return this.toUserObject(updatedUser);
  }

  async uploadMyAvatar(
    userId: string,
    file: Express.Multer.File | undefined,
  ): Promise<{ avatarUrl: string }> {
    const user = await this.requireActiveUser(userId);
    return await this.uploadAvatar(user.id, file);
  }

  async deleteMyAvatar(userId: string): Promise<UserObject> {
    const user = await this.requireActiveUser(userId);
    if (!user.avatarKey) return this.findMyProfile(userId);
    const updatedUser = await this.prisma.user.update({
      where: { id: user.id },
      data: { avatarKey: null },
      select: userObjectSelect,
    });
    try {
      await this.storage.delete(user.avatarKey);
    } catch (err) {
      this.logger.error(
        `Ошибка при удалении аватара ${user.avatarKey} для пользователя ${user.id}`,
        err instanceof Error ? err.stack : String(err),
      );
    }
    return this.toUserObject(updatedUser);
  }

  async archive(userId: string, actorUserId: string): Promise<UserObject> {
    const existingUser = await this.requireUser(userId);
    if (actorUserId === existingUser.id)
      throw new ForbiddenException("Нельзя архивировать самого себя");
    await this.assertCanDemoteAdmin(existingUser);
    const updatedUser = await this.prisma.$transaction(async (tx) => {
      await this.invitesService.revokeOpenInvites(tx, userId);
      const { count } = await tx.user.updateMany({
        where: {
          id: userId,
          archivedAt: null,
        },
        data: {
          archivedAt: new Date(),
          isActive: false,
        },
      });
      if (count === 1) {
        await tx.userHistoryEvent.create({
          data: {
            subjectUserId: userId,
            actorUserId,
            type: UserHistoryEventType.ARCHIVED,
          },
        });
      }
      return tx.user.findUniqueOrThrow({
        where: { id: userId },
        select: userObjectSelect,
      });
    });

    await this.sessionsService.revokeAllSessions(userId);
    return this.toUserObject(updatedUser);
  }

  async restore(userId: string, actorUserId: string): Promise<UserObject> {
    await this.requireUser(userId);
    const updatedUser = await this.prisma.$transaction(async (tx) => {
      const { count } = await tx.user.updateMany({
        where: {
          id: userId,
          archivedAt: { not: null },
        },
        data: {
          archivedAt: null,
          isActive: false,
        },
      });

      if (count === 1) {
        await tx.userHistoryEvent.create({
          data: {
            subjectUserId: userId,
            actorUserId,
            type: UserHistoryEventType.RESTORED,
          },
        });
      }

      return tx.user.findUniqueOrThrow({
        where: { id: userId },
        select: userObjectSelect,
      });
    });
    return this.toUserObject(updatedUser);
  }
}
