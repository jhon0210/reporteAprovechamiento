import { Cargo, Perfil } from './perfil-cargo';

export interface UsuarioProps {
  id?: number;
  nomUser: string;
  apeUser: string;
  usuario: string;
  /** Hash de la clave. Nunca se expone fuera del dominio/infraestructura. */
  claveHash: string;
  cedula: string;
  idPerfil: number;
  idCargo: number | null;
  perfil?: Perfil;
  cargo?: Cargo | null;
}

export class Usuario {
  id?: number;
  nomUser: string;
  apeUser: string;
  usuario: string;
  claveHash: string;
  cedula: string;
  idPerfil: number;
  idCargo: number | null;
  perfil?: Perfil;
  cargo?: Cargo | null;

  constructor(props: UsuarioProps) {
    this.id = props.id;
    this.nomUser = props.nomUser;
    this.apeUser = props.apeUser;
    this.usuario = props.usuario;
    this.claveHash = props.claveHash;
    this.cedula = props.cedula;
    this.idPerfil = props.idPerfil;
    this.idCargo = props.idCargo;
    this.perfil = props.perfil;
    this.cargo = props.cargo;
  }
}
