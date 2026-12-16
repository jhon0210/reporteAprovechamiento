import { UsuarioNotFoundError } from '../../../domain/errors';
import { UsuarioRepository } from '../../../domain/repositories/usuario.repository';
import { UsuarioOutput } from '../../dtos/usuario.dto';
import { toUsuarioOutput } from '../../mappers/usuario.mapper';

export class GetUsuarioUseCase {
  constructor(private readonly usuarios: UsuarioRepository) {}

  async execute(id: number): Promise<UsuarioOutput> {
    const usuario = await this.usuarios.findById(id);
    if (!usuario) throw new UsuarioNotFoundError(`id ${id}`);
    return toUsuarioOutput(usuario);
  }
}
