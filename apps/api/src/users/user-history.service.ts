import { Injectable } from "@nestjs/common";
import { UserHistoryEventType } from "../generated/prisma/enums.js";
import { PrismaService } from "../prisma/prisma.service.js";
import {
  UserHistoryFeedEventObject,
  UserHistoryFeedPageObject,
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

  async findRecentEvents(type?: UserHistoryEventType): Promise<UserHistoryFeedEventObject[]> {
    const page = await this.findRecentEventsPage(type);
    return page.items;
  }

  async findRecentEventsPage(
    type?: UserHistoryEventType,
    after?: string,
  ): Promise<UserHistoryFeedPageObject> {
    const pageSize = 50;

    const events = await this.prisma.userHistoryEvent.findMany({
      where: type === undefined ? {} : { type },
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
