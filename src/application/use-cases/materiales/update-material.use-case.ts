import { CodigoMaterialDuplicadoError, MaterialNotFoundError } from '../../../domain/errors';
import { MaterialRepository } from '../../../domain/repositories/material.repository';
import { applyDefined } from '../../../shared/utils/apply-defined.util';
import { MaterialOutput, UpdateMaterialInput } from '../../dtos/material.dto';
import { toMaterialOutput } from '../../mappers/material.mapper';

export class UpdateMaterialUseCase {
  constructor(private readonly materiales: MaterialRepository) {}

  async execute(id: number, input: UpdateMaterialInput): Promise<MaterialOutput> {
    const material = await this.materiales.findById(id);
    if (!material) throw new MaterialNotFoundError(id);

    if (input.codigo !== undefined && input.codigo !== material.codigo) {
      const other = await this.materiales.findByCodigo(input.codigo);
      if (other && other.id !== id) throw new CodigoMaterialDuplicadoError(input.codigo);
    }

    applyDefined(material, input);
    return toMaterialOutput(await this.materiales.save(material));
  }
}
