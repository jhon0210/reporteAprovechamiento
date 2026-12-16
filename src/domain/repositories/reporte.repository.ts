import { Reporte } from '../entities/reporte.entity';
import { PageParams, PageResult } from './pagination';

export interface ReporteFilters {
  idMat?: number;
  idEca?: number;
  idUser?: number;
  /** Rango sobre FechaVenta, inclusivo (YYYY-MM-DD). */
  desde?: string;
  hasta?: string;
}

export interface ReporteSummary {
  totalCantidad: number;
  totalValor: number;
  totalReportes: number;
}

export interface ReporteRepository {
  /** Inserta; el consecutivo lo asigna la secuencia de la BD de forma atómica. */
  save(reporte: Reporte): Promise<Reporte>;
  findByConsecutivo(consecutivo: number): Promise<Reporte | null>;
  findAll(filters: ReporteFilters, page: PageParams): Promise<PageResult<Reporte>>;
  summarize(filters: ReporteFilters): Promise<ReporteSummary>;
}
