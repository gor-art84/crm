import { Field, Int, ObjectType, registerEnumType } from "@nestjs/graphql";
import { Role, UserHistoryEventType } from "../../generated/prisma/enums.js";

registerEnumType(UserHistoryEventType, { name: "UserHistoryEventType" });

@ObjectType()
export class UserHistoryEventObject {
  @Field(() => String)
  id: string;

  @Field(() => Date)
  createdAt: Date;

  @Field(() => String)
  actorUserId: string;

  @Field(() => UserHistoryEventType)
  type: UserHistoryEventType;

  @Field(() => String)
  actorName: string;

  @Field(() => Role, { nullable: true })
  previousRole: Role | null;

  @Field(() => Role, { nullable: true })
  newRole: Role | null;
}

@ObjectType()
export class MyUserHistoryEventObject {
  @Field(() => String)
  id: string;

  @Field(() => UserHistoryEventType)
  type: UserHistoryEventType;

  @Field(() => Date)
  createdAt: Date;

  @Field(() => Role, { nullable: true })
  previousRole: Role | null;

  @Field(() => Role, { nullable: true })
  newRole: Role | null;

  @Field(() => String, { nullable: true })
  actorName: string | null;
}

@ObjectType()
export class UserHistoryFeedEventObject extends UserHistoryEventObject {
  @Field(() => String)
  subjectUserId: string;

  @Field(() => String)
  subjectName: string;
}

@ObjectType()
export class UserHistoryFeedPageObject {
  @Field(() => [UserHistoryFeedEventObject])
  items: UserHistoryFeedEventObject[];

  @Field(() => String, { nullable: true })
  nextCursor: string | null;
}

@ObjectType()
export class UserHistorySubjectLastEventObject {
  @Field(() => UserHistoryEventType)
  type: UserHistoryEventType;

  @Field(() => Date)
  createdAt: Date;
}

@ObjectType()
export class UserHistorySubjectObject {
  @Field(() => String)
  id: string;

  @Field(() => String)
  name: string;

  @Field(() => UserHistorySubjectLastEventObject, { nullable: true })
  lastEvent?: UserHistorySubjectLastEventObject | null;
}

@ObjectType()
export class UserHistorySubjectsPageObject {
  @Field(() => [UserHistorySubjectObject])
  items: UserHistorySubjectObject[];

  @Field(() => Int)
  total: number;
}
