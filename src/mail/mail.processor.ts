import { Processor, WorkerHost } from "@nestjs/bullmq";
import { Logger } from "@nestjs/common";
import { Job } from "bullmq";
import { MailService } from "./mail.service";
import { SendMailDto, BatchEmailJob, BatchEmailResult } from "./dto/send-mail.dto";

@Processor("email_queue")
export class MailProcessor extends WorkerHost {
  private logger = new Logger(MailProcessor.name);
  constructor(private readonly mailService: MailService) {
    super();
  }
  async process(job: Job<SendMailDto | BatchEmailJob, any, string>): Promise<any> {
    this.logger.log(`Processing job ${job.id}: Type ${job.name}`);
    this.logger.log(`${JSON.stringify(job)}`);

    // You can use a switch statement to handle different job names/types
    switch (job.name) {
      case "sendStudentActivationMail": {
        const { to, subject, body } = job.data as SendMailDto;
        this.logger.log(`Sending email to: ${to} with subject: ${subject}`);

        // --- Actual work happens here ---
        await this.mailService.sendMail({ to, subject, body });
        // --- End of work ---

        this.logger.log(`Email successfully sent for job ${job.id}.`);
        return { success: true, recipient: to }; // Return a result for the job
      }
      case "sendBatch": {
        const batchData = job.data as BatchEmailJob;
        this.logger.log(`Sending batch of ${batchData.emails.length} emails`);

        // Process emails in the batch (with optional delay between sends for rate limiting)
        const results: BatchEmailResult[] = [];
        for (const email of batchData.emails) {
          try {
            await this.mailService.sendMail(email);
            results.push({ success: true, recipient: email.to });
            // Optional: Add a small delay between emails to avoid overwhelming SMTP
            await new Promise(resolve => setTimeout(resolve, 100)); // 100ms delay
          } catch (error) {
            this.logger.error(`Failed to send email to ${email.to}: ${error.message}`);
            results.push({ success: false, recipient: email.to, error: error.message });
          }
        }

        this.logger.log(`Batch job ${job.id} completed. Sent: ${results.filter(r => r.success).length}/${batchData.emails.length}`);
        return { success: true, results };
      }
      default:
        this.logger.error(`Unknown job type: ${job.name}`);
        throw new Error(`Unknown job type: ${job.name}`);
    }
  }
}
