import { EcaRepository } from '../../../domain/repositories/eca.repository';
import { EcaOutput, ListEcasInput } from '../../dtos/eca.dto';
import { PaginatedOutput } from '../../dtos/pagination.dto';
import { toEcaOutput } from '../../mappers/eca.mapper';
import { toPaginated } from '../../mappers/pagination.mapper';
import { ESTADO } from '../../../domain/entities/estado';

export class ListEcasUseCase {
  constructor(private readonly ecas: EcaRepository) {}

  async execute(input: ListEcasInput): Promise<PaginatedOutput<EcaOutput>> {
    const page = { page: input.page, limit: input.limit };
    const result = await this.ecas.findAll(page, { estado: input.estado ?? ESTADO.ACTIVO });
    return toPaginated(result, page, toEcaOutput);
  }
}
