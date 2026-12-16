import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Eca } from '../../../domain/entities/eca.entity';
import { Estado } from '../../../domain/entities/estado';
import { EcaRepository } from '../../../domain/repositories/eca.repository';
import { PageParams, PageResult } from '../../../domain/repositories/pagination';
import { EcaOrmEntity } from '../entities';
import { ecaToDomain, ecaToOrm } from '../mappers/eca.orm-mapper';

@Injectable()
export class TypeOrmEcaRepository implements EcaRepository {
  constructor(@InjectRepository(EcaOrmEntity) private readonly repo: Repository<EcaOrmEntity>) {}

  async findById(id: number): Promise<Eca | null> {
    const row = await this.repo.findOne({ where: { id } });
    return row ? ecaToDomain(row) : null;
  }

  async findAll(
    { page, limit }: PageParams,
    filter?: { estado?: Estado },
  ): Promise<PageResult<Eca>> {
    const [rows, total] = await this.repo.findAndCount({
      where: filter?.estado ? { estado: filter.estado } : {},
      order: { nomEca: 'ASC', id: 'ASC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return { items: rows.map(ecaToDomain), total };
  }

  async save(eca: Eca): Promise<Eca> {
    return ecaToDomain(await this.repo.save(ecaToOrm(eca)));
  }
}
