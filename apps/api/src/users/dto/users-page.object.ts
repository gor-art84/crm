import { Field, Int, ObjectType } from "@nestjs/graphql";
import { UserObject } from "./user.object.js";

@ObjectType()
export class UsersPageObject {
  @Field(() => [UserObject])
  items: UserObject[];

  @Field(() => Int)
  total: number;
}
