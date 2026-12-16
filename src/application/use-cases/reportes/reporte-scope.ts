import { ReporteInvalidoError } from '../../../domain/errors';
import { ReporteFilters } from '../../../domain/repositories/reporte.repository';
import { ROLES } from '../../../shared/constants/roles';
import { isValidISODate } from '../../../shared/utils/date.util';
import { AuthenticatedUser } from '../../dtos/auth.dto';

export function isAdmin(user: AuthenticatedUser): boolean {
  return user.perfil === ROLES.ADMIN;
}

/** Valida el rango y aplica el alcance: operario solo ve sus reportes. */
export function buildReporteFilters(
  requester: AuthenticatedUser,
  criteria: { id_mat?: number; id_eca?: number; desde?: string; hasta?: string },
): ReporteFilters {
  for (const [campo, valor] of [
    ['desde', criteria.desde],
    ['hasta', criteria.hasta],
  ] as const) {
    if (valor !== undefined && !isValidISODate(valor)) {
      throw new ReporteInvalidoError(`${campo} debe tener formato YYYY-MM-DD válido`);
    }
  }
  if (criteria.desde && criteria.hasta && criteria.desde > criteria.hasta) {
    throw new ReporteInvalidoError('desde no puede ser posterior a hasta');
  }
  return {
    idMat: criteria.id_mat,
    idEca: criteria.id_eca,
    desde: criteria.desde,
    hasta: criteria.hasta,
    idUser: isAdmin(requester) ? undefined : requester.id,
  };
}
