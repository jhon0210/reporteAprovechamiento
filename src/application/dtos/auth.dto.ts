import { UsuarioOutput } from './usuario.dto';

/** Usuario resuelto a partir del access token; es lo que ven guards y decoradores. */
export interface AuthenticatedUser {
  id: number;
  usuario: string;
  perfil: string;
}

export interface LoginInput {
  usuario: string;
  clave: string;
}

export type LoginUserOutput = Pick<
  UsuarioOutput,
  'id_user' | 'nomUser' | 'apeUser' | 'usuario' | 'perfil' | 'cargo'
>;

export interface LoginOutput {
  access_token: string;
  refresh_token: string;
  user: LoginUserOutput;
}

export interface RefreshInput {
  refresh_token: string;
}

export interface RefreshOutput {
  access_token: string;
}
