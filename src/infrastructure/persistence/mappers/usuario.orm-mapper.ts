import { Usuario } from '../../../domain/entities/usuario.entity';
import { UsuarioOrmEntity } from '../entities';

export const usuarioToDomain = (o: UsuarioOrmEntity): Usuario =>
  new Usuario({
    id: o.id,
    nomUser: o.nomUser,
    apeUser: o.apeUser,
    usuario: o.usuario,
    claveHash: o.clave,
    cedula: String(o.cedula),
    idPerfil: o.idPerfil,
    idCargo: o.idCargo,
    perfil: o.perfil ? { id: o.perfil.id, nombre: o.perfil.perfil } : undefined,
    cargo: o.cargo ? { id: o.cargo.id, nombre: o.cargo.cargo, estado: o.cargo.estado } : null,
  });

export const usuarioToOrm = (u: Usuario): UsuarioOrmEntity => {
  const o = new UsuarioOrmEntity();
  if (u.id !== undefined) o.id = u.id;
  o.nomUser = u.nomUser;
  o.apeUser = u.apeUser;
  o.usuario = u.usuario;
  o.clave = u.claveHash;
  o.cedula = u.cedula;
  o.idPerfil = u.idPerfil;
  o.idCargo = u.idCargo;
  return o;
};
