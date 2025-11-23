import { Exclude } from 'class-transformer';
import { IsEmail, IsString, MinLength } from 'class-validator';
import { Match } from 'src/shared/decorators/custom-validator.decorator';

export class LoginBodyDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8)
  password: string;
}

export class LoginResponseDto {
  accessToken: string;
  refreshToken: string;

  constructor(partial: Partial<LoginResponseDto>) {
    Object.assign(this, partial);
  }
}

export class RegisterBodyDto extends LoginBodyDto {
  @IsString()
  name: string;

  @IsString()
  @MinLength(8)
  @Match('password', { message: 'Confirm password does not match' })
  confirmPassword: string;
}

export class RegisterResponseDto {
  id: number;
  email: string;
  name: string;
  @Exclude() password: string;
  createdAt: Date;
  updatedAt: Date;

  constructor(partial: Partial<RegisterResponseDto>) {
    Object.assign(this, partial);
  }
}

export class RefreshTokenBodyDto {
  @IsString()
  refreshToken: string;
}

export class RefreshTokenResponseDto extends LoginResponseDto {}

export class LogoutBodyDto extends RefreshTokenBodyDto {}

export class LogoutResponseDto {
  message: string;

  constructor(partial: Partial<LogoutResponseDto>) {
    Object.assign(this, partial);
  }
}
