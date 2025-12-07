import { Module } from "@nestjs/common";
import { UserService } from "./user.service";
import { UserController } from "./user.controller";

@Module({
  providers: [UserService],
  exports: [UserService],
  controllers: [UserController], // Export UserService to be used in other modules
})
export class UserModule {}
