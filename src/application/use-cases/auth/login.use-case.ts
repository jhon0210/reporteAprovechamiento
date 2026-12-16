import { AuthenticatedUser, LoginInput, LoginOutput } from '../../dtos/auth.dto';
import { RefreshToken } from '../../../domain/entities/refresh-token.entity';
import { InvalidCredentialsError } from '../../../domain/errors';
import { RefreshTokenRepository } from '../../../domain/repositories/refresh-token.repository';
import { UsuarioRepository } from '../../../domain/repositories/usuario.repository';
import { requireId } from '../../../shared/utils/require-id.util';
import { PasswordHasher } from '../../ports/password-hasher.port';
import { TokenService } from '../../ports/token-service.port';

export class LoginUseCase {
  constructor(
    private readonly usuarios: UsuarioRepository,
    private readonly hasher: PasswordHasher,
    private readonly tokens: TokenService,
    private readonly refreshTokens: RefreshTokenRepository,
  ) {}

  async execute(input: LoginInput): Promise<LoginOutput> {
    const usuario = await this.usuarios.findByUsuario(input.usuario);
    if (!usuario) throw new InvalidCredentialsError();

    const valid = await this.hasher.compare(input.clave, usuario.claveHash);
    if (!valid) throw new InvalidCredentialsError();

    const id = requireId(usuario.id, 'usuario');
    const perfil = usuario.perfil?.nombre ?? '';
    const authUser: AuthenticatedUser = { id, usuario: usuario.usuario, perfil };

    const accessToken = await this.tokens.signAccessToken({
      sub: authUser.id,
      usuario: authUser.usuario,
      perfil: authUser.perfil,
    });
    const refresh = await this.tokens.signRefreshToken(id);
    await this.refreshTokens.save(new RefreshToken(refresh.jti, id, refresh.expiresAt));

    return {
      access_token: accessToken,
      refresh_token: refresh.token,
      user: {
        id_user: id,
        nomUser: usuario.nomUser,
        apeUser: usuario.apeUser,
        usuario: usuario.usuario,
        perfil: usuario.perfil?.nombre ?? null,
        cargo: usuario.cargo?.nombre ?? null,
      },
    };
  }
}
