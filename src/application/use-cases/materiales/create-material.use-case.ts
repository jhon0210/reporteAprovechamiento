import { Material } from '../../../domain/entities/material.entity';
import { CodigoMaterialDuplicadoError } from '../../../domain/errors';
import { MaterialRepository } from '../../../domain/repositories/material.repository';
import { CreateMaterialInput, MaterialOutput } from '../../dtos/material.dto';
import { toMaterialOutput } from '../../mappers/material.mapper';

export class CreateMaterialUseCase {
  constructor(private readonly materiales: MaterialRepository) {}

  async execute(input: CreateMaterialInput): Promise<MaterialOutput> {
    if (await this.materiales.findByCodigo(input.codigo)) {
      throw new CodigoMaterialDuplicadoError(input.codigo);
    }
    const saved = await this.materiales.save(
      new Material({ codigo: input.codigo, nomMaterial: input.nomMaterial }),
    );
    return toMaterialOutput(saved);
  }
}
