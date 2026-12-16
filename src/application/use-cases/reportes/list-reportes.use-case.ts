import { ReporteRepository } from '../../../domain/repositories/reporte.repository';
import { PaginatedOutput } from '../../dtos/pagination.dto';
import { ListReportesInput, ReporteOutput } from '../../dtos/reporte.dto';
import { toPaginated } from '../../mappers/pagination.mapper';
import { toReporteOutput } from '../../mappers/reporte.mapper';
import { buildReporteFilters } from './reporte-scope';

export class ListReportesUseCase {
  constructor(private readonly reportes: ReporteRepository) {}

  async execute(input: ListReportesInput): Promise<PaginatedOutput<ReporteOutput>> {
    const filters = buildReporteFilters(input.requester, input);
    const page = { page: input.page, limit: input.limit };
    return toPaginated(await this.reportes.findAll(filters, page), page, toReporteOutput);
  }
}
