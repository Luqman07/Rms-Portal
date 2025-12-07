import { Module } from "@nestjs/common";
import { StudentService } from "./student.service";
import { StudentController } from "./student.controller";
import { AuthModule } from "src/auth/auth.module";
import { MailModule } from "src/mail/mail.module";
import { QueueModule } from "src/queue/queue.module";

@Module({
  imports: [AuthModule, MailModule, QueueModule],
  controllers: [StudentController],
  providers: [StudentService],
})
export class StudentModule {}
