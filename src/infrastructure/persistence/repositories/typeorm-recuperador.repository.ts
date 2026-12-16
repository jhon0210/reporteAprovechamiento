import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Estado } from '../../../domain/entities/estado';
import { Recuperador } from '../../../domain/entities/recuperador.entity';
import { PageParams, PageResult } from '../../../domain/repositories/pagination';
import { RecuperadorRepository } from '../../../domain/repositories/recuperador.repository';
import { ESTADO } from '../../../domain/entities/estado';
import { RecuperadorOrmEntity } from '../entities';
import { recuperadorToDomain, recuperadorToOrm } from '../mappers/recuperador.orm-mapper';

const RELATIONS = { eca: true } as const;

@Injectable()
export class TypeOrmRecuperadorRepository implements RecuperadorRepository {
  constructor(
    @InjectRepository(RecuperadorOrmEntity) private readonly repo: Repository<RecuperadorOrmEntity>,
  ) {}

  async findById(id: number): Promise<Recuperador | null> {
    const row = await this.repo.findOne({ where: { id }, relations: RELATIONS });
    return row ? recuperadorToDomain(row) : null;
  }

  async findActiveByCedula(cedula: string): Promise<Recuperador | null> {
    const row = await this.repo.findOne({
      where: { cedula, estado: ESTADO.ACTIVO },
      relations: RELATIONS,
    });
    return row ? recuperadorToDomain(row) : null;
  }

  async findAll(
    { page, limit }: PageParams,
    filter?: { estado?: Estado },
  ): Promise<PageResult<Recuperador>> {
    const [rows, total] = await this.repo.findAndCount({
      where: filter?.estado ? { estado: filter.estado } : {},
      relations: RELATIONS,
      order: { id: 'ASC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return { items: rows.map(recuperadorToDomain), total };
  }

  async save(recuperador: Recuperador): Promise<Recuperador> {
    const saved = await this.repo.save(recuperadorToOrm(recuperador));
    const reloaded = await this.findById(saved.id);
    if (!reloaded) throw new Error('Recuperador guardado pero no recuperable');
    return reloaded;
  }
}
