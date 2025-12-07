import { IsEmail, IsNotEmpty, IsOptional, IsString } from "class-validator";
import { Role } from "src/common/enums/role.enum";

export class CreateStudentDto {
  @IsNotEmpty()
  @IsString()
  firstName: string;

  @IsNotEmpty()
  @IsString()
  middleName: string;

  @IsNotEmpty()
  @IsString()
  lastName: string;

  @IsNotEmpty()
  @IsEmail()
  email: string;

  @IsOptional()
  @IsString()
  password: string;

  @IsNotEmpty()
  role: Role;

  @IsNotEmpty()
  @IsString()
  admissionNo: string;

  @IsNotEmpty()
  @IsString()
  className: string;
}
