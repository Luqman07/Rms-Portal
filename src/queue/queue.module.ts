import { BullModule } from "@nestjs/bullmq";
import { Module } from "@nestjs/common";
import { QueueService } from "./queue.service";

@Module({
  imports: [BullModule.registerQueue({ name: "sendMail" })],
  providers: [QueueService],
  exports: [QueueService],
})
export class QueueModule {}
