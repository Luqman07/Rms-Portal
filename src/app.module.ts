import { Logger, MiddlewareConsumer, Module } from "@nestjs/common";
import { AuthModule } from "./auth/auth.module";
import { ConfigModule } from "@nestjs/config";
import { PrismaService } from "./prisma/prisma.service";
import { PrismaModule } from "./prisma/prisma.module";
import { UserModule } from "./user/user.module";
import { StudentModule } from "./student/student.module";
import { ClassModule } from "./class/class.module";
import { TeacherModule } from "./teacher/teacher.module";
import { ParentModule } from "./parent/parent.module";
import { MailModule } from "./mail/mail.module";
import { LoggerMiddleware } from "./middleware/logger.middleware";
import { AppController } from "./app.controller";
import { AppService } from "./app.service";
import { BullModule } from "@nestjs/bullmq";

@Module({
  imports: [
    AuthModule,
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    UserModule,
    StudentModule,
    ClassModule,
    TeacherModule,
    ParentModule,
    MailModule,
    BullModule.forRoot({
      connection: {
        host: process.env.REDIS_HOST || "127.0.0.1",
        port: parseInt(process.env.REDIS_PORT || "6379", 10),
        username: process.env.REDIS_USERNAME,
        password: process.env.REDIS_PASSWORD,
      },
    }),
  ],
  providers: [AppService, PrismaService],
  controllers: [AppController],
})
export class AppModule {
  private readonly logger = new Logger(AppModule.name);
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggerMiddleware).forRoutes("*");
    this.logger.log(process.env.REDIS_HOST);
    this.logger.log(process.env.REDIS_PORT);
  }
}
