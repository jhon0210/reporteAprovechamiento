import { Eca } from '../entities/eca.entity';
import { Estado } from '../entities/estado';
import { PageParams, PageResult } from './pagination';

export interface EcaRepository {
  findById(id: number): Promise<Eca | null>;
  findAll(page: PageParams, filter?: { estado?: Estado }): Promise<PageResult<Eca>>;
  save(eca: Eca): Promise<Eca>;
}
