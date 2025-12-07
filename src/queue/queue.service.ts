import { InjectQueue } from "@nestjs/bullmq";
import { Injectable } from "@nestjs/common";
import { Queue } from "bullmq";
import { EmailJob } from "./dto/emailjob.dto";

@Injectable()
export class QueueService {
  // Queue service implementation goes here
  constructor(@InjectQueue("sendMail") private readonly mailQueue: Queue) {}

  async addMailJob(job: EmailJob) {
    await this.mailQueue.add("sendMail", job);
  }
}
