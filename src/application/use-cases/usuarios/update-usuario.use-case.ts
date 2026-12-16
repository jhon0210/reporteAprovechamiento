import { CedulaDuplicadaError, UsuarioDuplicadoError, UsuarioNotFoundError } from '../../../domain/errors';
import { UsuarioRepository } from '../../../domain/repositories/usuario.repository';
import { Cedula } from '../../../domain/value-objects';
import { UpdateUsuarioInput, UsuarioOutput } from '../../dtos/usuario.dto';
import { toUsuarioOutput } from '../../mappers/usuario.mapper';
import { PasswordHasher } from '../../ports/password-hasher.port';

export class UpdateUsuarioUseCase {
  constructor(
    private readonly usuarios: UsuarioRepository,
    private readonly hasher: PasswordHasher,
  ) {}

  async execute(id: number, input: UpdateUsuarioInput): Promise<UsuarioOutput> {
    const usuario = await this.usuarios.findById(id);
    if (!usuario) throw new UsuarioNotFoundError(`id ${id}`);

    if (input.usuario !== undefined && input.usuario !== usuario.usuario) {
      const other = await this.usuarios.findByUsuario(input.usuario);
      if (other && other.id !== id) throw new UsuarioDuplicadoError(input.usuario);
      usuario.usuario = input.usuario;
    }
    if (input.cedula !== undefined) {
      const cedula = Cedula.create(input.cedula).value;
      if (cedula !== usuario.cedula) {
        const other = await this.usuarios.findByCedula(cedula);
        if (other && other.id !== id) throw new CedulaDuplicadaError(cedula);
        usuario.cedula = cedula;
      }
    }
    if (input.nomUser !== undefined) usuario.nomUser = input.nomUser;
    if (input.apeUser !== undefined) usuario.apeUser = input.apeUser;
    if (input.id_perfil !== undefined) usuario.idPerfil = input.id_perfil;
    if (input.id_cargo !== undefined) usuario.idCargo = input.id_cargo;
    if (input.clave !== undefined) usuario.claveHash = await this.hasher.hash(input.clave);

    return toUsuarioOutput(await this.usuarios.save(usuario));
  }
}
