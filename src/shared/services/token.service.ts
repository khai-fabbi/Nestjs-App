import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { TokenPayload } from '../types/token';

@Injectable()
export class TokenService {
  constructor(private readonly jwtService: JwtService) {}

  generateToken(payload: { userId: number }) {
    return this.jwtService.sign(payload, {
      secret: process.env.JWT_SECRET as string,
      expiresIn: '7d',
      algorithm: 'HS256',
    });
  }

  verifyToken(token: string): Promise<TokenPayload> {
    return this.jwtService.verifyAsync(token, {
      secret: process.env.JWT_SECRET as string,
      algorithms: ['HS256'],
    });
  }

  generateRefreshToken({ userId }: { userId: number }): Promise<string> {
    return this.jwtService.signAsync(
      { userId },
      {
        secret: process.env.JWT_REFRESH_SECRET as string,
        expiresIn: '30d',
        algorithm: 'HS256',
      },
    );
  }

  verifyRefreshToken(token: string): Promise<TokenPayload> {
    return this.jwtService.verifyAsync(token, {
      secret: process.env.JWT_REFRESH_SECRET,
      algorithms: ['HS256'],
    });
  }
}
