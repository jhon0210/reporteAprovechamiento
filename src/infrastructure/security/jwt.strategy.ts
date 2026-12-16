import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { AuthenticatedUser } from '../../application/dtos/auth.dto';
import { UsuarioRepository } from '../../domain/repositories/usuario.repository';
import { USUARIO_REPOSITORY } from '../../shared/tokens';
import { EnvVars } from '../config/env.validation';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    config: ConfigService<EnvVars, true>,
    @Inject(USUARIO_REPOSITORY) private readonly usuarios: UsuarioRepository,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.get('JWT_SECRET', { infer: true }),
    });
  }

  /** El perfil se relee de la BD: un cambio de rol aplica de inmediato. */
  async validate(payload: { sub: string }): Promise<AuthenticatedUser> {
    const usuario = await this.usuarios.findById(Number(payload.sub));
    if (!usuario || usuario.id === undefined) throw new UnauthorizedException();
    return { id: usuario.id, usuario: usuario.usuario, perfil: usuario.perfil?.nombre ?? '' };
  }
}
