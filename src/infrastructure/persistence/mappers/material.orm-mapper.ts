import { Material } from '../../../domain/entities/material.entity';
import { MaterialOrmEntity } from '../entities';

export const materialToDomain = (o: MaterialOrmEntity): Material =>
  new Material({ id: o.id, codigo: o.codigo, nomMaterial: o.nomMaterial });

export const materialToOrm = (m: Material): MaterialOrmEntity => {
  const o = new MaterialOrmEntity();
  if (m.id !== undefined) o.id = m.id;
  o.codigo = m.codigo;
  o.nomMaterial = m.nomMaterial;
  return o;
};
