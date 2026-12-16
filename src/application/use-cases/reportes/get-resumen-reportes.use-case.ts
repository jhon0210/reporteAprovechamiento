import { ReporteRepository } from '../../../domain/repositories/reporte.repository';
import { ResumenReportesInput, ResumenReportesOutput } from '../../dtos/reporte.dto';
import { buildReporteFilters } from './reporte-scope';

export class GetResumenReportesUseCase {
  constructor(private readonly reportes: ReporteRepository) {}

  async execute(input: ResumenReportesInput): Promise<ResumenReportesOutput> {
    const filters = buildReporteFilters(input.requester, input);
    const summary = await this.reportes.summarize(filters);
    return {
      total_cantidad: summary.totalCantidad,
      total_valor: summary.totalValor,
      total_reportes: summary.totalReportes,
      desde: input.desde ?? null,
      hasta: input.hasta ?? null,
    };
  }
}
