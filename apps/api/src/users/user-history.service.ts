import { Injectable } from "@nestjs/common";
import { Prisma } from "../generated/prisma/client.js";
import { UserHistoryEventType } from "../generated/prisma/enums.js";
import { PrismaService } from "../prisma/prisma.service.js";
import {
  UserHistoryFeedEventObject,
  UserHistoryFeedPageObject,
  UserHistorySubjectsPageObject,
} from "./dto/user-history-event.object.js";
import { formatUserHistoryName } from "./format-user-history-name.js";

const historyNameSelect = {
  lastName: true,
  firstName: true,
  middleName: true,
};

@Injectable()
export class UserHistoryService {
  constructor(private readonly prisma: PrismaService) {}

  async findMyHistory(userId: string) {
    const events = await this.prisma.userHistoryEvent.findMany({
      where: { subjectUserId: userId },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      select: {
        id: true,
        type: true,
        createdAt: true,
        previousRole: true,
        newRole: true,
        actor: {
          select: historyNameSelect,
        },
      },
    });
    return events.map(({ actor, ...event }) => {
      return {
        ...event,
        actorName:
          event.type === UserHistoryEventType.ROLE_CHANGED ? formatUserHistoryName(actor) : null,
      };
    });
  }

  async findUsersWithHistory(
    page: number,
    pageSize: number,
    search?: string,
  ): Promise<UserHistorySubjectsPageObject> {
    const where: Prisma.UserWhereInput = {
      historyEvents: { some: {} },
    };

    const needle = search?.trim();

    if (needle) {
      const words = needle.split(/\s+/);
      const contains = (value: string) => ({
        contains: value.replace(/[\\%_]/g, "\\$&"),
        mode: "insensitive" as const,
      });

      where.AND = words.map((word) => ({
        OR: [
          { lastName: contains(word) },
          { firstName: contains(word) },
          { middleName: contains(word) },
        ],
      }));
    }

    const [users, total] = await this.prisma.$transaction(
      [
        this.prisma.user.findMany({
          where,
          select: {
            id: true,
            ...historyNameSelect,
            historyEvents: {
              orderBy: [{ createdAt: "desc" }, { id: "desc" }],
              take: 1,
              select: {
                type: true,
                createdAt: true,
              },
            },
          },
          orderBy: [{ lastName: "asc" }, { firstName: "asc" }, { id: "desc" }],
          skip: (page - 1) * pageSize,
          take: pageSize,
        }),
        this.prisma.user.count({ where }),
      ],
      { isolationLevel: Prisma.TransactionIsolationLevel.RepeatableRead },
    );

    return {
      items: users.map((user) => ({
        id: user.id,
        name: formatUserHistoryName(user),
        lastEvent: user.historyEvents[0] ?? null,
      })),
      total,
    };
  }

  async findRecentEvents(type?: UserHistoryEventType): Promise<UserHistoryFeedEventObject[]> {
    const page = await this.findRecentEventsPage(type);
    return page.items;
  }

  async findRecentEventsPage(
    type?: UserHistoryEventType,
    after?: string,
    subjectUserId?: string,
  ): Promise<UserHistoryFeedPageObject> {
    const pageSize = 50;

    const events = await this.prisma.userHistoryEvent.findMany({
      where: {
        ...(type === undefined ? {} : { type }),
        ...(subjectUserId === undefined ? {} : { subjectUserId }),
      },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: pageSize + 1,
      ...(after === undefined ? {} : { cursor: { id: after }, skip: 1 }),
      select: {
        id: true,
        type: true,
        createdAt: true,
        actorUserId: true,
        actor: {
          select: historyNameSelect,
        },
        subjectUserId: true,
        subject: {
          select: historyNameSelect,
        },
        previousRole: true,
        newRole: true,
      },
    });
    const items = events.slice(0, pageSize).map(({ actor, subject, ...event }) => ({
      ...event,
      actorName: formatUserHistoryName(actor),
      subjectName: formatUserHistoryName(subject),
    }));

    return {
      items,
      nextCursor: events.length > pageSize ? (items.at(-1)?.id ?? null) : null,
    };
  }
}
