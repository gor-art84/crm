-- AlterEnum
ALTER TYPE "UserHistoryEventType" ADD VALUE 'ROLE_CHANGED';

-- AlterTable
ALTER TABLE "UserHistoryEvent" ADD COLUMN     "newRole" "Role",
ADD COLUMN     "previousRole" "Role";
