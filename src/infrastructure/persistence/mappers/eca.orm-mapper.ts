import { Eca } from '../../../domain/entities/eca.entity';
import { Estado } from '../../../domain/entities/estado';
import { EcaOrmEntity } from '../entities';

export const ecaToDomain = (o: EcaOrmEntity): Eca =>
  new Eca({
    id: o.id,
    nomEca: o.nomEca,
    direccion: o.direccion ?? '',
    comuna: o.comuna ?? '',
    estado: o.estado as Estado,
    categoria: o.categoria ?? '',
    ruta: o.ruta ?? '',
    macroruta: o.macroruta ?? '',
  });

export const ecaToOrm = (e: Eca): EcaOrmEntity => {
  const o = new EcaOrmEntity();
  if (e.id !== undefined) o.id = e.id;
  o.nomEca = e.nomEca;
  o.direccion = e.direccion;
  o.comuna = e.comuna;
  o.estado = e.estado;
  o.categoria = e.categoria;
  o.ruta = e.ruta;
  o.macroruta = e.macroruta;
  return o;
};
