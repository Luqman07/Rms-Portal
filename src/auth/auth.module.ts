import { Module } from "@nestjs/common";
import { AuthService } from "./auth.service";
import { AuthController } from "./auth.controller";
import { UserModule } from "src/user/user.module";
import { PassportModule } from "@nestjs/passport";
import { JWT_SECRET } from "./constants";
import { JwtModule } from "@nestjs/jwt";
import { JwtStrategy } from "./passportStrategy/jwt.strategy";
import { LocalStrategy } from "./passportStrategy/local.strategy";
import { APP_GUARD } from "@nestjs/core";
import { JwtAuthGuard } from "./guard/jwt.guard";

@Module({
  imports: [
    UserModule,
    PassportModule,
    JwtModule.register({
      secret: JWT_SECRET,
      signOptions: { expiresIn: "1h" },
    }),
  ],
  providers: [
    AuthService,
    LocalStrategy,
    JwtStrategy,
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
  ],
  exports: [AuthService],
  controllers: [AuthController],
})
export class AuthModule {}
