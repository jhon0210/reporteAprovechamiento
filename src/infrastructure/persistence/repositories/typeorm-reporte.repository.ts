import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { Reporte } from '../../../domain/entities/reporte.entity';
import { PageParams, PageResult } from '../../../domain/repositories/pagination';
import {
  ReporteFilters,
  ReporteRepository,
  ReporteSummary,
} from '../../../domain/repositories/reporte.repository';
import { ReporteOrmEntity } from '../entities';
import { reporteToDomain, reporteToOrm } from '../mappers/reporte.orm-mapper';

@Injectable()
export class TypeOrmReporteRepository implements ReporteRepository {
  constructor(
    @InjectRepository(ReporteOrmEntity) private readonly repo: Repository<ReporteOrmEntity>,
  ) {}

  async save(reporte: Reporte): Promise<Reporte> {
    // El INSERT omite "consecutivo": lo asigna nextval() de la secuencia, atómico ante concurrencia.
    const saved = await this.repo.save(reporteToOrm(reporte));
    const reloaded = await this.findByConsecutivo(saved.consecutivo);
    if (!reloaded) throw new Error('Reporte guardado pero no recuperable');
    return reloaded;
  }

  async findByConsecutivo(consecutivo: number): Promise<Reporte | null> {
    const row = await this.repo.findOne({
      where: { consecutivo },
      relations: { material: true, eca: true },
    });
    return row ? reporteToDomain(row) : null;
  }

  async findAll(filters: ReporteFilters, { page, limit }: PageParams): Promise<PageResult<Reporte>> {
    const qb = this.repo
      .createQueryBuilder('r')
      .leftJoinAndSelect('r.material', 'm')
      .leftJoinAndSelect('r.eca', 'e')
      .orderBy('r.consecutivo', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);
    this.applyFilters(qb, filters);
    const [rows, total] = await qb.getManyAndCount();
    return { items: rows.map(reporteToDomain), total };
  }

  async summarize(filters: ReporteFilters): Promise<ReporteSummary> {
    const qb = this.repo
      .createQueryBuilder('r')
      .select('COALESCE(SUM(r.cantidad), 0)', 'totalCantidad')
      .addSelect('COALESCE(SUM(r.valor), 0)', 'totalValor')
      .addSelect('COUNT(*)', 'totalReportes');
    this.applyFilters(qb, filters);
    const raw = await qb.getRawOne<{
      totalCantidad: string;
      totalValor: string;
      totalReportes: string;
    }>();
    return {
      totalCantidad: Number(raw?.totalCantidad ?? 0),
      totalValor: Number(raw?.totalValor ?? 0),
      totalReportes: Number(raw?.totalReportes ?? 0),
    };
  }

  private applyFilters(qb: SelectQueryBuilder<ReporteOrmEntity>, f: ReporteFilters): void {
    if (f.idMat !== undefined) qb.andWhere('r.idMat = :idMat', { idMat: f.idMat });
    if (f.idEca !== undefined) qb.andWhere('r.idEca = :idEca', { idEca: f.idEca });
    if (f.idUser !== undefined) qb.andWhere('r.idUser = :idUser', { idUser: f.idUser });
    if (f.desde) qb.andWhere('r.fechaVenta >= :desde', { desde: f.desde });
    if (f.hasta) qb.andWhere('r.fechaVenta <= :hasta', { hasta: f.hasta });
  }
}
