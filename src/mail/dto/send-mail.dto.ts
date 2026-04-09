import { IsEmail, IsNotEmpty, IsString, IsArray, ValidateNested, IsBoolean, IsOptional } from "class-validator";
import { Type } from "class-transformer";
import { error } from "console";

export class SendMailDto {
  @IsString()
  @IsNotEmpty()
  to: string;

  @IsString()
  @IsNotEmpty()
  subject: string;

  @IsString()
  @IsNotEmpty()
  body: string;
}

export class EmailJob {
  @IsEmail()
  @IsNotEmpty()
  to: string;

  @IsString()
  subject: string;

  @IsString()
  body: string;
  // or just pass the user ID/object and fetch details in the processor
  @IsString()
  userId?: string;
}

export class BatchEmailJob {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => EmailJob)
  emails: EmailJob[];
}

export class BatchEmailResult{
  @IsBoolean()
  success: boolean;
  
  @IsEmail()
  recipient: string;

  @IsOptional()
  error?: string;
}

