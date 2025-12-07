import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import { ValidationPipe } from "@nestjs/common";
import { ResponseInterceptor } from "./common/interceptors/response.interceptor";
import { PrismaService } from "./prisma/prisma.service";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
  app.setGlobalPrefix("api/v1");
  app.useGlobalInterceptors(new ResponseInterceptor());
  const prisma = app.get(PrismaService);
  console.log("🔍 Checking database connection...");

  const connected = await prisma.isConnected();

  if (!connected) {
    console.error("Database is NOT connected. Server will NOT start.");
    process.exit(1); // stop the server startup
  }

  console.log("✅ Database connected. Starting server...");
  await app.listen(process.env.PORT ?? 3000);
  console.log(`Server running on port ${process.env.PORT ?? 3000}`);
}

bootstrap();
