import { Field, InputType, Int, registerEnumType } from "@nestjs/graphql";
import { Transform } from "class-transformer";
import { IsEnum, IsInt, IsOptional, IsString, Max, Min } from "class-validator";
import { Role } from "../../generated/prisma/enums.js";

export enum UsersListStatus {
  ACTIVE = "ACTIVE",
  INACTIVE = "INACTIVE",
  ARCHIVED = "ARCHIVED",
}
registerEnumType(UsersListStatus, { name: "UsersListStatus" });

@InputType()
export class UsersListInput {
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
  @Transform(({ value }) => (typeof value === "string" ? value.trim() : value))
  search?: string | null;

  @Field(() => Role, { nullable: true })
  @IsOptional()
  @IsEnum(Role)
  role?: Role | null;

  @Field(() => UsersListStatus, { nullable: true })
  @IsOptional()
  @IsEnum(UsersListStatus)
  status?: UsersListStatus | null;
}
