import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import * as nodemailer from "nodemailer";
import { SendMailDto } from "./dto/send-mail.dto";

@Injectable()
export class MailService {
  constructor(private readonly configService: ConfigService) {}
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
