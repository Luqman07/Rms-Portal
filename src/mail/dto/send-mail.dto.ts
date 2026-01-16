import { IsEmail, IsNotEmpty, IsString } from "class-validator";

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
