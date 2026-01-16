import { Processor, WorkerHost } from "@nestjs/bullmq";
import { Logger } from "@nestjs/common";
import { Job } from "bullmq";
import { MailService } from "./mail.service";
import { SendMailDto } from "./dto/send-mail.dto";

@Processor("email_queue")
export class MailProcessor extends WorkerHost {
  private logger = new Logger(MailProcessor.name);
  constructor(private readonly mailService: MailService) {
    super();
  }
  async process(job: Job<SendMailDto, any, string>): Promise<any> {
    this.logger.log(`Processing job ${job.id}: Type ${job.name}`);
    this.logger.log(`${JSON.stringify(job)}`);

    // You can use a switch statement to handle different job names/types
    switch (job.name) {
      case "sendMail": {
        const { to, subject, body } = job.data;
        this.logger.log(`Sending email to: ${to} with subject: ${subject}`);

        // --- Actual work happens here ---
        await this.mailService.sendMail({ to, subject, body });
        // --- End of work ---

        this.logger.log(`Email successfully sent for job ${job.id}.`);
        return { success: true, recipient: to }; // Return a result for the job
      }
      default:
        this.logger.error(`Unknown job type: ${job.name}`);
        throw new Error(`Unknown job type: ${job.name}`);
    }
  }
}
