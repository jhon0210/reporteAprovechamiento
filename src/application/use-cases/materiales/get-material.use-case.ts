import { MaterialNotFoundError } from '../../../domain/errors';
import { MaterialRepository } from '../../../domain/repositories/material.repository';
import { MaterialOutput } from '../../dtos/material.dto';
import { toMaterialOutput } from '../../mappers/material.mapper';

export class GetMaterialUseCase {
  constructor(private readonly materiales: MaterialRepository) {}

  async execute(id: number): Promise<MaterialOutput> {
    const material = await this.materiales.findById(id);
    if (!material) throw new MaterialNotFoundError(id);
    return toMaterialOutput(material);
  }
}
