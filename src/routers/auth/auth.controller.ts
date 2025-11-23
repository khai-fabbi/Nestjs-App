import { Body, Controller, Post } from '@nestjs/common';
import {
  LoginBodyDto,
  LoginResponseDto,
  LogoutBodyDto,
  LogoutResponseDto,
  RefreshTokenBodyDto,
  RefreshTokenResponseDto,
  RegisterBodyDto,
  RegisterResponseDto,
} from './auth.dto';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  async register(@Body() registerDto: RegisterBodyDto) {
    return new RegisterResponseDto(
      await this.authService.register(registerDto),
    );
  }

  @Post('login')
  async login(@Body() loginBody: LoginBodyDto) {
    return new LoginResponseDto(await this.authService.login(loginBody));
  }

  // @Auth([AuthType.Bearer, AuthType.APIKey], { condition: ConditionGuard.And })
  @Post('refresh-token')
  async refreshToken(@Body() refreshTokenBody: RefreshTokenBodyDto) {
    return new RefreshTokenResponseDto(
      await this.authService.refreshToken(refreshTokenBody),
    );
  }

  @Post('logout')
  async logout(@Body() logoutBody: LogoutBodyDto) {
    return new LogoutResponseDto(await this.authService.logout(logoutBody));
  }
}
