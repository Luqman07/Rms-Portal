import { IsEmail, IsNotEmpty, IsString } from "class-validator";
import { Role } from "../../common/enums/role.enum";

export class onboardUserDto {
  @IsNotEmpty()
  @IsEmail()
  email: string;

  @IsNotEmpty()
  @IsString()
  password: string;

  @IsNotEmpty()
  @IsString()
  firstName: string;

  @IsNotEmpty()
  @IsString()
  lastName: string;

  @IsNotEmpty()
  role: Role;
}
