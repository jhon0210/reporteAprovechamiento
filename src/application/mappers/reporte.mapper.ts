import { Reporte } from '../../domain/entities/reporte.entity';
import { requireId } from '../../shared/utils/require-id.util';
import { ReporteOutput } from '../dtos/reporte.dto';

export const toReporteOutput = (r: Reporte): ReporteOutput => ({
  consecutivo: requireId(r.consecutivo, 'reporte'),
  id_mat: r.idMat,
  nomMaterial: r.nomMaterial ?? null,
  cantidad: r.cantidad,
  valor: r.valor,
  id_user: r.idUser,
  id_eca: r.idEca,
  nomEca: r.nomEca ?? null,
  id_recuperador: r.idRecuperador,
  FechaRegistro: r.fechaRegistro,
  FechaVenta: r.fechaVenta,
});
