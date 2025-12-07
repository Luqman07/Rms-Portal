import { Injectable, OnModuleInit, Logger } from "@nestjs/common";
import { PrismaClient } from "@prisma/client";

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  private readonly logger = new Logger(PrismaService.name);
  private connected = false;

  constructor() {
    super();
  }

  async onModuleInit(): Promise<void> {
    try {
      await this.$connect();
      // for MongoDB: run a ping command to be sure
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      await this.$runCommandRaw({ ping: 1 });
      this.connected = true;
    } catch (error) {
      this.connected = false;
      throw error;
    }
  }

  // optional: use from other services/controllers to check health
  async isConnected(): Promise<boolean> {
    if (this.connected) return true;
    try {
      await this.$runCommandRaw({ ping: 1 });
      this.connected = true;
      return true;
    } catch {
      this.connected = false;
      return false;
    }
  }
}
