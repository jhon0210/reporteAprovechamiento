import { RefreshInput, RefreshOutput } from '../../dtos/auth.dto';
import { InvalidRefreshTokenError } from '../../../domain/errors';
import { RefreshTokenRepository } from '../../../domain/repositories/refresh-token.repository';
import { UsuarioRepository } from '../../../domain/repositories/usuario.repository';
import { TokenService } from '../../ports/token-service.port';

export class RefreshTokenUseCase {
  constructor(
    private readonly usuarios: UsuarioRepository,
    private readonly tokens: TokenService,
    private readonly refreshTokens: RefreshTokenRepository,
  ) {}

  async execute(input: RefreshInput): Promise<RefreshOutput> {
    const payload = await this.tokens.verifyRefreshToken(input.refresh_token);

    const stored = await this.refreshTokens.findByJti(payload.jti);
    if (!stored || !stored.isUsable()) throw new InvalidRefreshTokenError();

    const usuario = await this.usuarios.findById(payload.sub);
    if (!usuario) throw new InvalidRefreshTokenError();

    const accessToken = await this.tokens.signAccessToken({
      sub: payload.sub,
      usuario: usuario.usuario,
      perfil: usuario.perfil?.nombre ?? '',
    });
    return { access_token: accessToken };
  }
}
