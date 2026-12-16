import { Usuario } from '../../domain/entities/usuario.entity';
import { requireId } from '../../shared/utils/require-id.util';
import { UsuarioOutput } from '../dtos/usuario.dto';

/** Omite deliberadamente la clave y su hash. */
export const toUsuarioOutput = (u: Usuario): UsuarioOutput => ({
  id_user: requireId(u.id, 'usuario'),
  nomUser: u.nomUser,
  apeUser: u.apeUser,
  usuario: u.usuario,
  cedula: u.cedula,
  id_perfil: u.idPerfil,
  perfil: u.perfil?.nombre ?? null,
  id_cargo: u.idCargo,
  cargo: u.cargo?.nombre ?? null,
});
