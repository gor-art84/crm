import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service.js";
import { getRequest } from "../get-request.js";

@Injectable()
export class AdministratorGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const userId = getRequest(context).session?.userId;
    if (!userId) {
      throw new UnauthorizedException("Unauthorized");
    }

    const user = await this.prisma.user.findUnique({
      where: {
        id: userId,
      },
      select: {
        role: true,
        isActive: true,
      },
    });

    if (!user?.isActive) {
      throw new UnauthorizedException("Unauthorized");
    }

    if (user.role !== "ADMINISTRATOR") {
      throw new ForbiddenException("Forbidden");
    }

    return true;
  }
}
