import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService, JwtSignOptions } from '@nestjs/jwt';
import { randomUUID } from 'crypto';
import {
  AccessTokenPayload,
  RefreshTokenPayload,
  SignedRefreshToken,
  TokenService,
} from '../../application/ports/token-service.port';
import { InvalidRefreshTokenError } from '../../domain/errors';
import { EnvVars } from '../config/env.validation';

@Injectable()
export class JwtTokenService implements TokenService {
  constructor(
    private readonly jwt: JwtService,
    private readonly config: ConfigService<EnvVars, true>,
  ) {}

  signAccessToken(payload: AccessTokenPayload): Promise<string> {
    return this.jwt.signAsync(
      { sub: String(payload.sub), usuario: payload.usuario, perfil: payload.perfil },
      {
        secret: this.config.get('JWT_SECRET', { infer: true }),
        expiresIn: this.config.get<JwtSignOptions['expiresIn']>('JWT_EXPIRES_IN'),
      },
    );
  }

  async signRefreshToken(userId: number): Promise<SignedRefreshToken> {
    const jti = randomUUID();
    const token = await this.jwt.signAsync(
      { sub: String(userId) },
      {
        secret: this.config.get('JWT_REFRESH_SECRET', { infer: true }),
        expiresIn: this.config.get<JwtSignOptions['expiresIn']>('JWT_REFRESH_EXPIRES_IN'),
        jwtid: jti,
      },
    );
    const decoded = this.jwt.decode<{ exp: number }>(token);
    return { token, jti, expiresAt: new Date(decoded.exp * 1000) };
  }

  async verifyRefreshToken(token: string): Promise<RefreshTokenPayload> {
    try {
      const payload = await this.jwt.verifyAsync<{ sub: string; jti?: string }>(token, {
        secret: this.config.get('JWT_REFRESH_SECRET', { infer: true }),
      });
      const sub = Number(payload.sub);
      if (!Number.isInteger(sub) || typeof payload.jti !== 'string') {
        throw new InvalidRefreshTokenError();
      }
      return { sub, jti: payload.jti };
    } catch {
      throw new InvalidRefreshTokenError();
    }
  }
}
