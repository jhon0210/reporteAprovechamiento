import { Material } from '../../domain/entities/material.entity';
import { requireId } from '../../shared/utils/require-id.util';
import { MaterialOutput } from '../dtos/material.dto';

export const toMaterialOutput = (m: Material): MaterialOutput => ({
  id_mat: requireId(m.id, 'material'),
  codigo: m.codigo,
  nomMaterial: m.nomMaterial,
});
