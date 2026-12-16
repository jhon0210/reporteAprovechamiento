import { RefreshInput } from '../../dtos/auth.dto';
import { InvalidRefreshTokenError } from '../../../domain/errors';
import { RefreshTokenRepository } from '../../../domain/repositories/refresh-token.repository';
import { TokenService } from '../../ports/token-service.port';

export class LogoutUseCase {
  constructor(
    private readonly tokens: TokenService,
    private readonly refreshTokens: RefreshTokenRepository,
  ) {}

  /** Idempotente: un token inválido o ajeno no genera error ni se revoca. */
  async execute(input: RefreshInput & { userId: number }): Promise<void> {
    try {
      const payload = await this.tokens.verifyRefreshToken(input.refresh_token);
      if (payload.sub === input.userId) {
        await this.refreshTokens.revoke(payload.jti);
      }
    } catch (error) {
      if (!(error instanceof InvalidRefreshTokenError)) throw error;
    }
  }
}
