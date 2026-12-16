import { UsuarioNotFoundError } from '../../../domain/errors';
import { UsuarioRepository } from '../../../domain/repositories/usuario.repository';
import { Cedula } from '../../../domain/value-objects';
import { UsuarioOutput } from '../../dtos/usuario.dto';
import { toUsuarioOutput } from '../../mappers/usuario.mapper';

export class GetUsuarioByCedulaUseCase {
  constructor(private readonly usuarios: UsuarioRepository) {}

  async execute(cedula: string): Promise<UsuarioOutput> {
    const valid = Cedula.create(cedula);
    const usuario = await this.usuarios.findByCedula(valid.value);
    if (!usuario) throw new UsuarioNotFoundError(`cédula ${valid.value}`);
    return toUsuarioOutput(usuario);
  }
}
