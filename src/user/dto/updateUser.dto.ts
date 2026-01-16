import { IsEnum, IsNotEmpty } from "class-validator";
import { Role } from "src/common/enums/role.enum";

export class UpdateRoleDto {
  @IsEnum(Role, {
    message:
      "Role must be a valid enum value (SUPER_ADMIN, SCHOOL_ADMIN, etc.)",
  })
  @IsNotEmpty()
  role: Role;
}
