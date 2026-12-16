export interface UsuarioOutput {
  id_user: number;
  nomUser: string;
  apeUser: string;
  usuario: string;
  cedula: string;
  id_perfil: number;
  perfil: string | null;
  id_cargo: number | null;
  cargo: string | null;
}

export interface CreateUsuarioInput {
  nomUser: string;
  apeUser: string;
  usuario: string;
  clave: string;
  cedula: string;
  id_perfil: number;
  id_cargo?: number | null;
}

export type UpdateUsuarioInput = Partial<CreateUsuarioInput>;
