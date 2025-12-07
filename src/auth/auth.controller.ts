import { Body, Controller, Post, Request, UseGuards } from "@nestjs/common";
import { AuthService } from "./auth.service";
import { SignUpDto } from "./dto";
import { LocalAuthGuard } from "./guard/localauth.guard";
import { Public } from "src/common/decorators/public";

@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @UseGuards(LocalAuthGuard)
  @Post("signin")
  signIn(@Request() req) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    return this.authService.login(req.user);
  }

  @Public()
  @Post("signup")
  signUp(@Body() body: SignUpDto) {
    return this.authService.signUp(body);
  }
}
