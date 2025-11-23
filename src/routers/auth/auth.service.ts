import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import {
  isPrismaNotFoundError,
  isPrismaUniqueConstraintError,
} from 'src/shared/helpers';
import { HashingService } from 'src/shared/services/hashing.service';
import { PrismaService } from 'src/shared/services/prisma.service';
import { TokenService } from 'src/shared/services/token.service';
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

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly hashingService: HashingService,
    private readonly tokenService: TokenService,
  ) {}

  async register(registerDto: RegisterBodyDto): Promise<RegisterResponseDto> {
    try {
      const { email, password, name } = registerDto;
      const hashedPassword = await this.hashingService.hash(password);
      const newUser = await this.prisma.user.create({
        data: { email, password: hashedPassword, name },
      });
      return newUser;
    } catch (error) {
      console.error(error);
      if (isPrismaUniqueConstraintError(error)) {
        throw new ConflictException('Email already exists');
      }
      throw new InternalServerErrorException('Failed to register user');
    }
  }

  async login(loginBody: LoginBodyDto): Promise<LoginResponseDto> {
    const { email, password } = loginBody;
    const user = await this.prisma.user.findUnique({
      where: { email },
    });
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const isPasswordValid = await this.hashingService.compare(
      password,
      user.password,
    );
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const { accessToken, refreshToken } = await this.generateTokens(user.id);
    return { accessToken, refreshToken };
  }

  async refreshToken(
    refreshTokenBody: RefreshTokenBodyDto,
  ): Promise<RefreshTokenResponseDto> {
    const { refreshToken: refreshTokenFromBody } = refreshTokenBody;
    try {
      //1. verify refresh token
      const { userId } =
        await this.tokenService.verifyRefreshToken(refreshTokenFromBody);
      //2. check if refresh token is in database
      await this.prisma.refreshToken.findUniqueOrThrow({
        where: { token: refreshTokenFromBody },
      });

      //3. delete old refresh token
      await this.prisma.refreshToken.delete({
        where: { token: refreshTokenFromBody },
      });

      //4. generate new tokens
      return this.generateTokens(userId);
    } catch (error) {
      console.error(error);
      if (isPrismaNotFoundError(error)) {
        throw new UnauthorizedException('Invalid refresh token');
      }
      throw new InternalServerErrorException('Failed to refresh token');
    }
  }

  async logout(logoutBody: LogoutBodyDto): Promise<LogoutResponseDto> {
    const { refreshToken } = logoutBody;
    try {
      //1. verify refresh token
      await this.tokenService.verifyRefreshToken(refreshToken);

      //2. delete refresh token
      await this.prisma.refreshToken.delete({
        where: { token: refreshToken },
      });
      return { message: 'Logged out successfully' };
    } catch (error) {
      console.error(error);
      if (isPrismaNotFoundError(error)) {
        throw new UnauthorizedException('Refresh token not found');
      }
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  private async generateTokens(userId: number) {
    const [accessToken, refreshToken] = await Promise.all([
      this.tokenService.generateToken({ userId }),
      this.tokenService.generateRefreshToken({ userId }),
    ]);
    const decodedRefreshToken =
      await this.tokenService.verifyRefreshToken(refreshToken);

    await this.prisma.refreshToken.create({
      data: {
        token: refreshToken,
        userId,
        expiresAt: new Date(decodedRefreshToken.exp * 1000), // Convert seconds to milliseconds
      },
    });

    return { accessToken, refreshToken };
  }
}
