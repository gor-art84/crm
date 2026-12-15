import { Field, InputType, Int } from "@nestjs/graphql";
import { IsInt, IsOptional, IsString, Max, Min } from "class-validator";

@InputType()
export class UserHistorySubjectInput {
  @Field(() => Int)
  @IsInt()
  @Min(1)
  page = 1;

  @Field(() => Int)
  @IsInt()
  @Min(1)
  @Max(100)
  pageSize = 20;

  @Field(() => String, { nullable: true })
  @IsOptional()
  @IsString()
  search?: string | null;
}
