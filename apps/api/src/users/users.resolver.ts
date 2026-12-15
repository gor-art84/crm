import { UnauthorizedException, UseGuards } from "@nestjs/common";
import { Args, Context, Mutation, Parent, Query, ResolveField, Resolver } from "@nestjs/graphql";
import { Permissions } from "../auth/decorators/permissions.decorator.js";
import type { GqlContext } from "../auth/gql-context.js";
import { AdministratorGuard } from "../auth/guards/administrator.guard.js";
import { PermissionsGuard } from "../auth/guards/permissions.guard.js";
import { SessionAuthGuard } from "../auth/guards/session-auth.guard.js";
import { Permission, UserHistoryEventType } from "../generated/prisma/enums.js";
import { CreateUserInput } from "./dto/create-user.input.js";
import { UpdateUserInput } from "./dto/update-user.input.js";
import { UserObject } from "./dto/user.object.js";
import {
  UserHistoryEventObject,
  UserHistoryFeedEventObject,
  UserHistoryFeedPageObject,
  UserHistorySubjectsPageObject,
} from "./dto/user-history-event.object.js";
import { UserHistorySubjectInput } from "./dto/user-history-subjects.input.js";
import { UsersListInput } from "./dto/users-list.input.js";
import { UsersPageObject } from "./dto/users-page.object.js";
import { UserHistoryService } from "./user-history.service.js";
import { UsersService } from "./users.service.js";

@Resolver(() => UserObject)
export class UsersResolver {
  constructor(
    private readonly usersService: UsersService,
    private readonly userHistoryService: UserHistoryService,
  ) {}

  @Query(() => UsersPageObject)
  @UseGuards(SessionAuthGuard, PermissionsGuard)
  @Permissions(Permission.USERS_READ)
  async users(
    @Args("input", { type: () => UsersListInput, nullable: true })
    input?: UsersListInput,
  ): Promise<UsersPageObject> {
    const options = input ?? new UsersListInput();
    return this.usersService.findPage(options);
  }

  @Query(() => [UserHistoryEventObject])
  @UseGuards(SessionAuthGuard, PermissionsGuard)
  @Permissions(Permission.USERS_READ)
  async userHistory(@Args("userId", { type: () => String }) userId: string) {
    return this.usersService.findHistory(userId);
  }

  @Mutation(() => UserObject)
  @UseGuards(SessionAuthGuard, PermissionsGuard)
  @Permissions(Permission.USERS_WRITE)
  async createUser(@Args("createUserInput") createUserInput: CreateUserInput) {
    return this.usersService.create(createUserInput);
  }

  @Mutation(() => UserObject)
  @UseGuards(SessionAuthGuard, PermissionsGuard)
  @Permissions(Permission.USERS_WRITE)
  async deactivateUser(@Args("userId") userId: string, @Context() context: GqlContext) {
    const actorUserId = context.req.session?.userId;
    if (!actorUserId) {
      throw new UnauthorizedException("Actor user ID is not available");
    }
    return this.usersService.deactivate(userId, actorUserId);
  }

  @Mutation(() => UserObject)
  @UseGuards(SessionAuthGuard, PermissionsGuard)
  @Permissions(Permission.USERS_WRITE)
  async activateUser(@Args("userId") userId: string, @Context() context: GqlContext) {
    const actorUserId = context.req.session?.userId;
    if (!actorUserId) {
      throw new UnauthorizedException("Actor user ID is not available");
    }
    return this.usersService.activate(userId, actorUserId);
  }

  @Mutation(() => UserObject)
  @UseGuards(SessionAuthGuard, PermissionsGuard)
  @Permissions(Permission.USERS_WRITE)
  async updateUser(
    @Args("userId") userId: string,
    @Args("updateUserInput") updateUserInput: UpdateUserInput,
    @Context() context: GqlContext,
  ) {
    const actorUserId = context.req.session?.userId;
    if (!actorUserId) {
      throw new UnauthorizedException("Actor user ID is not available");
    }
    return this.usersService.update(userId, updateUserInput, actorUserId);
  }

  @ResolveField(() => String, { nullable: true })
  avatarUrl(@Parent() user: { avatarKey: string | null }): string | null {
    return this.usersService.getAvatarUrl(user.avatarKey);
  }

  @Mutation(() => UserObject)
  @UseGuards(SessionAuthGuard, PermissionsGuard)
  @Permissions(Permission.USERS_WRITE)
  async archiveUser(@Args("userId") userId: string, @Context() context: GqlContext) {
    const actorUserId = context.req.session?.userId;
    if (!actorUserId) {
      throw new UnauthorizedException("Actor user ID is not available");
    }
    return this.usersService.archive(userId, actorUserId);
  }

  @Mutation(() => UserObject)
  @UseGuards(SessionAuthGuard, PermissionsGuard)
  @Permissions(Permission.USERS_WRITE)
  async restoreUser(@Args("userId") userId: string, @Context() context: GqlContext) {
    const actorUserId = context.req.session?.userId;
    if (!actorUserId) {
      throw new UnauthorizedException("Actor user ID is not available");
    }
    return this.usersService.restore(userId, actorUserId);
  }

  @Query(() => [UserHistoryFeedEventObject])
  @UseGuards(SessionAuthGuard, AdministratorGuard)
  async userHistoryFeed(
    @Args("type", { type: () => UserHistoryEventType, nullable: true })
    type?: UserHistoryEventType | null,
  ) {
    return this.userHistoryService.findRecentEvents(type ?? undefined);
  }

  @Query(() => UserHistorySubjectsPageObject)
  @UseGuards(SessionAuthGuard, AdministratorGuard)
  async userHistorySubjects(
    @Args("input", { type: () => UserHistorySubjectInput, nullable: true })
    input?: UserHistorySubjectInput,
  ): Promise<UserHistorySubjectsPageObject> {
    const options = input ?? new UserHistorySubjectInput();

    return this.userHistoryService.findUsersWithHistory(
      options.page,
      options.pageSize,
      options.search ?? undefined,
    );
  }

  @Query(() => UserHistoryFeedPageObject)
  @UseGuards(SessionAuthGuard, AdministratorGuard)
  async userHistoryFeedPage(
    @Args("type", { type: () => UserHistoryEventType, nullable: true })
    type?: UserHistoryEventType | null,
    @Args("after", { type: () => String, nullable: true })
    after?: string | null,
    @Args("subjectUserId", { type: () => String, nullable: true })
    subjectUserId?: string | null,
  ) {
    return this.userHistoryService.findRecentEventsPage(
      type ?? undefined,
      after ?? undefined,
      subjectUserId ?? undefined,
    );
  }
}
