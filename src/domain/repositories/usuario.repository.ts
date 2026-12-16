import { Usuario } from '../entities/usuario.entity';
import { PageParams, PageResult } from './pagination';

export interface UsuarioRepository {
  findById(id: number): Promise<Usuario | null>;
  findByUsuario(usuario: string): Promise<Usuario | null>;
  findByCedula(cedula: string): Promise<Usuario | null>;
  findAll(page: PageParams): Promise<PageResult<Usuario>>;
  save(usuario: Usuario): Promise<Usuario>;
}
