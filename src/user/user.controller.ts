import { Body, Controller, Get, Param, Patch } from "@nestjs/common";
import { UserService } from "./user.service";
// import { Role } from "@prisma/client";
// import { Roles } from "src/common/decorators/roles.decorator";
import { UpdateRoleDto } from "./dto/updateUser.dto";

@Controller("users")
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get()
  async getAllUsers() {
    return await this.userService.getAllUsers();
  }

  @Get(":email")
  async getUserByEmail(@Param("email") email: string) {
    return await this.userService.getUserByEmail(email);
  }

  @Patch("role/:id")
  async updateUserRole(
    @Param("id") id: string,
    @Body() updateRoleDto: UpdateRoleDto,
  ) {
    return await this.userService.updateUserRole(id, updateRoleDto.role);
  }
}
