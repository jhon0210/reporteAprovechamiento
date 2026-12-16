import { ESTADO } from '../../../domain/entities/estado';
import { RecuperadorRepository } from '../../../domain/repositories/recuperador.repository';
import { PaginatedOutput } from '../../dtos/pagination.dto';
import { ListRecuperadoresInput, RecuperadorOutput } from '../../dtos/recuperador.dto';
import { toPaginated } from '../../mappers/pagination.mapper';
import { toRecuperadorOutput } from '../../mappers/recuperador.mapper';

export class ListRecuperadoresUseCase {
  constructor(private readonly recuperadores: RecuperadorRepository) {}

  async execute(input: ListRecuperadoresInput): Promise<PaginatedOutput<RecuperadorOutput>> {
    const page = { page: input.page, limit: input.limit };
    const result = await this.recuperadores.findAll(page, { estado: input.estado ?? ESTADO.ACTIVO });
    return toPaginated(result, page, toRecuperadorOutput);
  }
}
