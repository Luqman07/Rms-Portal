import {
  IsOptional,
  IsString,
  IsIn,
  IsInt,
  Min,
  Max,
  IsEnum,
} from "class-validator";
import { Transform, Type } from "class-transformer";
import { Status } from "@prisma/client";

export class ListStudentsQueryDto {
  @IsOptional()
  @IsString()
  q?: string;

  @IsOptional()
  @IsString()
  class?: string;

  @IsOptional()
  @Transform(({ value }: { value: any }): string | undefined => {
    if (!value) return undefined;
    // Convert to PascalCase to match enum: "active" → "Active"
    return (
      String(value).charAt(0).toUpperCase() +
      String(value).slice(1).toLowerCase()
    );
  })
  @IsEnum(Status)
  status?: Status;

  @IsOptional()
  @IsString()
  sortBy?: string = "createdAt";

  @IsOptional()
  @IsIn(["asc", "desc"])
  sortOrder?: "asc" | "desc" = "desc";

  // Offset pagination
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 10;

  // date filters as ISO strings
  @IsOptional()
  @IsString()
  minCreated?: string;

  @IsOptional()
  @IsString()
  maxCreated?: string;
}
