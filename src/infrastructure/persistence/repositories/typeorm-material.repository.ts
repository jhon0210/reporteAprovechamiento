import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Material } from '../../../domain/entities/material.entity';
import { MaterialRepository } from '../../../domain/repositories/material.repository';
import { PageParams, PageResult } from '../../../domain/repositories/pagination';
import { MaterialOrmEntity } from '../entities';
import { materialToDomain, materialToOrm } from '../mappers/material.orm-mapper';

@Injectable()
export class TypeOrmMaterialRepository implements MaterialRepository {
  constructor(
    @InjectRepository(MaterialOrmEntity) private readonly repo: Repository<MaterialOrmEntity>,
  ) {}

  async findById(id: number): Promise<Material | null> {
    const row = await this.repo.findOne({ where: { id } });
    return row ? materialToDomain(row) : null;
  }

  async findByCodigo(codigo: number): Promise<Material | null> {
    const row = await this.repo.findOne({ where: { codigo } });
    return row ? materialToDomain(row) : null;
  }

  async findAll({ page, limit }: PageParams): Promise<PageResult<Material>> {
    const [rows, total] = await this.repo.findAndCount({
      order: { id: 'ASC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return { items: rows.map(materialToDomain), total };
  }

  async save(material: Material): Promise<Material> {
    return materialToDomain(await this.repo.save(materialToOrm(material)));
  }
}
