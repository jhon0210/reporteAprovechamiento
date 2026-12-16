import { Usuario } from '../../../domain/entities/usuario.entity';
import { CedulaDuplicadaError, UsuarioDuplicadoError } from '../../../domain/errors';
import { UsuarioRepository } from '../../../domain/repositories/usuario.repository';
import { Cedula } from '../../../domain/value-objects';
import { CreateUsuarioInput, UsuarioOutput } from '../../dtos/usuario.dto';
import { toUsuarioOutput } from '../../mappers/usuario.mapper';
import { PasswordHasher } from '../../ports/password-hasher.port';

export class CreateUsuarioUseCase {
  constructor(
    private readonly usuarios: UsuarioRepository,
    private readonly hasher: PasswordHasher,
  ) {}

  async execute(input: CreateUsuarioInput): Promise<UsuarioOutput> {
    const cedula = Cedula.create(input.cedula).value;

    if (await this.usuarios.findByUsuario(input.usuario)) {
      throw new UsuarioDuplicadoError(input.usuario);
    }
    if (await this.usuarios.findByCedula(cedula)) {
      throw new CedulaDuplicadaError(cedula);
    }

    const saved = await this.usuarios.save(
      new Usuario({
        nomUser: input.nomUser,
        apeUser: input.apeUser,
        usuario: input.usuario,
        claveHash: await this.hasher.hash(input.clave),
        cedula,
        idPerfil: input.id_perfil,
        idCargo: input.id_cargo ?? null,
      }),
    );
    return toUsuarioOutput(saved);
  }
}
