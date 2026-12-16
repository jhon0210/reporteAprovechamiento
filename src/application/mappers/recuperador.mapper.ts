import { Recuperador } from '../../domain/entities/recuperador.entity';
import { requireId } from '../../shared/utils/require-id.util';
import { RecuperadorOutput } from '../dtos/recuperador.dto';
import { toEcaOutput } from './eca.mapper';

export const toRecuperadorOutput = (r: Recuperador): RecuperadorOutput => ({
  id_recuperador: requireId(r.id, 'recuperador'),
  nombre: r.nombre,
  apellido: r.apellido,
  cedula: r.cedula,
  bancarizado: r.bancarizado,
  estado: r.estado,
  id_eca: r.idEca,
  nomEca: r.eca?.nomEca ?? null,
  eca: r.eca ? toEcaOutput(r.eca) : null,
});
