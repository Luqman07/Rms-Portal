import { IsEmail, IsNotEmpty, IsString } from "class-validator";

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
