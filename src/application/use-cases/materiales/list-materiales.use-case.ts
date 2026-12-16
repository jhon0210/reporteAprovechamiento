import { MaterialRepository } from '../../../domain/repositories/material.repository';
import { MaterialOutput } from '../../dtos/material.dto';
import { PageQuery, PaginatedOutput } from '../../dtos/pagination.dto';
import { toMaterialOutput } from '../../mappers/material.mapper';
import { toPaginated } from '../../mappers/pagination.mapper';

export class ListMaterialesUseCase {
  constructor(private readonly materiales: MaterialRepository) {}

  async execute(query: PageQuery): Promise<PaginatedOutput<MaterialOutput>> {
    const result = await this.materiales.findAll(query);
    return toPaginated(result, query, toMaterialOutput);
  }
}
