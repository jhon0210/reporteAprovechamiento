import { Material } from '../entities/material.entity';
import { PageParams, PageResult } from './pagination';

export interface MaterialRepository {
  findById(id: number): Promise<Material | null>;
  findByCodigo(codigo: number): Promise<Material | null>;
  findAll(page: PageParams): Promise<PageResult<Material>>;
  /** Inserta si no tiene id; actualiza en caso contrario. */
  save(material: Material): Promise<Material>;
}
