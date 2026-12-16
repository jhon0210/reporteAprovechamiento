import { Estado } from '../entities/estado';
import { Recuperador } from '../entities/recuperador.entity';
import { PageParams, PageResult } from './pagination';

export interface RecuperadorRepository {
  findById(id: number): Promise<Recuperador | null>;
  /** Solo considera registros activos (la cédula es única entre activos). */
  findActiveByCedula(cedula: string): Promise<Recuperador | null>;
  findAll(page: PageParams, filter?: { estado?: Estado }): Promise<PageResult<Recuperador>>;
  save(recuperador: Recuperador): Promise<Recuperador>;
}
