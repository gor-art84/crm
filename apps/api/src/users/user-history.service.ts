import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service.js";
import { UserHistoryFeedEventObject } from "./dto/user-history-event.object.js";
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
    return this.prisma.userHistoryEvent.findMany({
      where: { subjectUserId: userId },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      select: {
        id: true,
        type: true,
        createdAt: true,
      },
    });
  }

  async findRecentEvents(): Promise<UserHistoryFeedEventObject[]> {
    const events = await this.prisma.userHistoryEvent.findMany({
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: 50,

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
      },
    });
    return events.map(({ actor, subject, ...event }) => {
      return {
        ...event,
        actorName: formatUserHistoryName(actor),
        subjectName: formatUserHistoryName(subject),
      };
    });
  }
}
