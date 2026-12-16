import { ReporteNotFoundError } from '../../../domain/errors';
import { ReporteRepository } from '../../../domain/repositories/reporte.repository';
import { AuthenticatedUser } from '../../dtos/auth.dto';
import { ReporteOutput } from '../../dtos/reporte.dto';
import { toReporteOutput } from '../../mappers/reporte.mapper';
import { isAdmin } from './reporte-scope';

export class GetReporteUseCase {
  constructor(private readonly reportes: ReporteRepository) {}

  async execute(consecutivo: number, requester: AuthenticatedUser): Promise<ReporteOutput> {
    const reporte = await this.reportes.findByConsecutivo(consecutivo);
    // Un operario no debe poder distinguir un reporte ajeno de uno inexistente.
    if (!reporte || (!isAdmin(requester) && reporte.idUser !== requester.id)) {
      throw new ReporteNotFoundError(consecutivo);
    }
    return toReporteOutput(reporte);
  }
}
