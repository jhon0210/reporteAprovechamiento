import { UsuarioRepository } from '../../../domain/repositories/usuario.repository';
import { PageQuery, PaginatedOutput } from '../../dtos/pagination.dto';
import { UsuarioOutput } from '../../dtos/usuario.dto';
import { toPaginated } from '../../mappers/pagination.mapper';
import { toUsuarioOutput } from '../../mappers/usuario.mapper';

export class ListUsuariosUseCase {
  constructor(private readonly usuarios: UsuarioRepository) {}

  async execute(query: PageQuery): Promise<PaginatedOutput<UsuarioOutput>> {
    return toPaginated(await this.usuarios.findAll(query), query, toUsuarioOutput);
  }
}
