import { Eca } from '../../domain/entities/eca.entity';
import { requireId } from '../../shared/utils/require-id.util';
import { EcaOutput } from '../dtos/eca.dto';

export const toEcaOutput = (e: Eca): EcaOutput => ({
  id_eca: requireId(e.id, 'ECA'),
  nomEca: e.nomEca,
  direccion: e.direccion,
  comuna: e.comuna,
  estado: e.estado,
  categoria: e.categoria,
  ruta: e.ruta,
  macroruta: e.macroruta,
});
