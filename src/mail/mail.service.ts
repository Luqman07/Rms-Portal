import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import * as nodemailer from "nodemailer";
import { EmailJob, SendMailDto, BatchEmailJob } from "./dto/send-mail.dto";
import { InjectQueue } from "@nestjs/bullmq";
import { Queue } from "bullmq";

@Injectable()
export class MailService {
  constructor(
    private readonly configService: ConfigService,
    @InjectQueue("email_queue") private readonly mailQueue: Queue,
  ) {}
  mailTransport() {
    // Implement mail transport logic here
    const transport = nodemailer.createTransport({
      host: this.configService.get("MAIL_HOST"),
      port: this.configService.get("MAIL_PORT"),
      secure: false,
      auth: {
        user: this.configService.get("MAIL_USER"),
        pass: this.configService.get("MAIL_PASS"),
      },
    });
    return transport;
  }

  async addMailtoQueue(job: EmailJob) {
    const jobPromise = await this.mailQueue.add("sendStudentActivationMail", job, {
      attempts: 3, // Retry up to 3 times on failure
      backoff: {
        type: "exponential", // Use exponential backoff for retries
        delay: 1000,
      },
    });
    console.log(`Job ID ${JSON.stringify(job)} added to the email_queue`);
    return jobPromise;
  }
  async sendBatchEmails(batchJob: BatchEmailJob) {
    const jobPromise = await this.mailQueue.add("sendBatch", batchJob, {
      attempts: 3,
      backoff: {
        type: "exponential",
        delay: 2000, // Longer delay for batches
      },
      // Rate limiting: Limit to 1 batch per 10 seconds (adjust as needed)
      // rateLimiter: {
      //   duration: 10000, // 10 seconds
      //   max: 1, // 1 batch per window
      // },
    });
    console.log(`Batch job added to email_queue with ${batchJob.emails.length} emails`);
    return jobPromise;
  }
  async sendMail({ to, subject, body }: SendMailDto): Promise<void> {
    const transport = this.mailTransport();
    await transport.sendMail({
      from: this.configService.get("MAIL_FROM"),
      to,
      subject,
      html: body,
    });
  }

  verifyMailTransport() {
    // Verify SMTP connection
    const transport = this.mailTransport();
    transport.verify((error, success) => {
      if (error) {
        console.log("❌ SMTP connection failed:", error);
      } else {
        console.log("✅ SMTP server is ready:", success);
      }
    });
  }
}
