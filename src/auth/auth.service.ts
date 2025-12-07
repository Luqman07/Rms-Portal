import { ForbiddenException, Injectable } from "@nestjs/common";
import { UserService } from "src/user/user.service";
import { SignInDto, SignUpDto } from "./dto";
import { User } from "@prisma/client";
import * as argon from "argon2";
import { PrismaClientKnownRequestError } from "@prisma/client/runtime/library";
import { JwtService } from "@nestjs/jwt";

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private readonly jwtService: JwtService,
  ) {}

  async validateUser(signInDto: SignInDto): Promise<Partial<User> | null> {
    const user = await this.userService.getUserByEmail(signInDto.email);
    if (!user || !user.passwordHash) return null;
    const pwdCorrect = await argon.verify(
      user.passwordHash,
      signInDto.password,
    );
    if (!pwdCorrect) return null;

    return user;
  }

  // async signIn(
  //   signInDto: SignInDto,
  // ): Promise<Partial<User & { access_token: string }> | null> {
  //   const user = await this.userService.getUserByEmail(signInDto.email);
  //   if (!user || !user.passwordHash)
  //     throw new UnauthorizedException("User not found");
  //   const pwdCorrect = await argon.verify(
  //     user.passwordHash,
  //     signInDto.password,
  //   );
  //   if (!pwdCorrect) throw new UnauthorizedException("Invalid credentials");
  //   // omit passwordHash before returning
  //   // eslint-disable-next-line @typescript-eslint/no-unused-vars
  //   const { passwordHash, ...safeUser } = user;
  //   const payload = { email: user.email, sub: user.id };
  //   return {
  //     ...safeUser,
  //     access_token: this.jwtService.sign(payload),
  //   };
  // }

  login(user: User) {
    const payload = {
      email: user.email,
      sub: user.id,
      role: user.role,
    };
    return {
      userId: user.id,
      fullName: `${user.firstName} ${user.lastName}`,
      role: user.role,
      access_token: this.jwtService.sign(payload),
    };
  }

  async signUp(body: SignUpDto): Promise<Partial<User>> {
    const hash = await argon.hash(body.password);
    try {
      const user = await this.userService.createUser({
        email: body.email,
        passwordHash: hash,
        firstName: body.firstName,
        lastName: body.lastName,
        middleName: body.middleName,
      });
      return user;
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError) {
        if (error.code === "P2002") {
          throw new ForbiddenException("Credentials taken");
        }
      }
      throw error;
    }
  }

  async hashedPassword(password: string): Promise<string> {
    return await argon.hash(password);
  }
}
