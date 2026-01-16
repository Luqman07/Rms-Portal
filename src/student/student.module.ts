import { Module } from "@nestjs/common";
import { StudentService } from "./student.service";
import { StudentController } from "./student.controller";
import { AuthModule } from "src/auth/auth.module";
import { MailModule } from "src/mail/mail.module";

@Module({
  imports: [AuthModule, MailModule],
  controllers: [StudentController],
  providers: [StudentService],
})
export class StudentModule {}
