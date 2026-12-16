import { Reporte } from '../../../domain/entities/reporte.entity';
import { ReporteOrmEntity } from '../entities';

export const reporteToDomain = (o: ReporteOrmEntity): Reporte =>
  new Reporte({
    consecutivo: o.consecutivo,
    idMat: o.idMat,
    cantidad: Number(o.cantidad),
    valor: o.valor,
    idUser: o.idUser,
    idEca: o.idEca,
    idRecuperador: o.idRecuperador,
    fechaRegistro: o.fechaRegistro,
    fechaVenta: o.fechaVenta,
    nomMaterial: o.material?.nomMaterial,
    nomEca: o.eca?.nomEca,
  });

export const reporteToOrm = (r: Reporte): ReporteOrmEntity => {
  const o = new ReporteOrmEntity();
  if (r.consecutivo !== undefined) o.consecutivo = r.consecutivo;
  o.idMat = r.idMat;
  o.cantidad = r.cantidad;
  o.valor = r.valor;
  o.idUser = r.idUser;
  o.idEca = r.idEca;
  o.idRecuperador = r.idRecuperador;
  o.fechaRegistro = r.fechaRegistro;
  o.fechaVenta = r.fechaVenta;
  return o;
};
