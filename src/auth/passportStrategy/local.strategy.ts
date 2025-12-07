import { Strategy } from "passport-local";
import { AuthService } from "../auth.service";
import { SignInDto } from "../dto";
import { Injectable, UnauthorizedException } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { User } from "@prisma/client";

@Injectable()
export class LocalStrategy extends PassportStrategy(Strategy, "local") {
  constructor(private authService: AuthService) {
    super({ usernameField: "email" });
  }
  async validate(
    username: string,
    password: string,
  ): Promise<Partial<User> | null> {
    const user = await this.authService.validateUser({
      email: username,
      password,
    } as SignInDto);
    if (!user) throw new UnauthorizedException();
    return user;
  }
}
