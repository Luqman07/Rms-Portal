import { Injectable, Logger } from "@nestjs/common";

@Injectable()
export class AppService {
  private logger = new Logger(AppService.name);

  getApp(): string {
    this.logger.log("Hello World requested");
    return "Hello World!";
  }
}
