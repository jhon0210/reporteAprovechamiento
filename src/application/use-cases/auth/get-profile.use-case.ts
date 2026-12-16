import { UsuarioNotFoundError } from '../../../domain/errors';
import { UsuarioRepository } from '../../../domain/repositories/usuario.repository';
import { UsuarioOutput } from '../../dtos/usuario.dto';
import { toUsuarioOutput } from '../../mappers/usuario.mapper';

export class GetProfileUseCase {
  constructor(private readonly usuarios: UsuarioRepository) {}

  async execute(userId: number): Promise<UsuarioOutput> {
    const usuario = await this.usuarios.findById(userId);
    if (!usuario) throw new UsuarioNotFoundError(String(userId));
    return toUsuarioOutput(usuario);
  }
}
