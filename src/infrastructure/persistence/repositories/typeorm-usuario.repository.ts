import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Usuario } from '../../../domain/entities/usuario.entity';
import { PageParams, PageResult } from '../../../domain/repositories/pagination';
import { UsuarioRepository } from '../../../domain/repositories/usuario.repository';
import { UsuarioOrmEntity } from '../entities';
import { usuarioToDomain, usuarioToOrm } from '../mappers/usuario.orm-mapper';

const RELATIONS = { perfil: true, cargo: true } as const;

@Injectable()
export class TypeOrmUsuarioRepository implements UsuarioRepository {
  constructor(
    @InjectRepository(UsuarioOrmEntity) private readonly repo: Repository<UsuarioOrmEntity>,
  ) {}

  async findById(id: number): Promise<Usuario | null> {
    const row = await this.repo.findOne({ where: { id }, relations: RELATIONS });
    return row ? usuarioToDomain(row) : null;
  }

  async findByUsuario(usuario: string): Promise<Usuario | null> {
    const row = await this.repo.findOne({ where: { usuario }, relations: RELATIONS });
    return row ? usuarioToDomain(row) : null;
  }

  async findByCedula(cedula: string): Promise<Usuario | null> {
    const row = await this.repo.findOne({ where: { cedula }, relations: RELATIONS });
    return row ? usuarioToDomain(row) : null;
  }

  async findAll({ page, limit }: PageParams): Promise<PageResult<Usuario>> {
    const [rows, total] = await this.repo.findAndCount({
      relations: RELATIONS,
      order: { id: 'ASC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return { items: rows.map(usuarioToDomain), total };
  }

  async save(usuario: Usuario): Promise<Usuario> {
    const saved = await this.repo.save(usuarioToOrm(usuario));
    const reloaded = await this.findById(saved.id);
    if (!reloaded) throw new Error('Usuario guardado pero no recuperable');
    return reloaded;
  }
}
