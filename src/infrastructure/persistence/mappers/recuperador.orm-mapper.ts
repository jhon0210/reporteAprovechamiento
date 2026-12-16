import { Estado } from '../../../domain/entities/estado';
import { Recuperador } from '../../../domain/entities/recuperador.entity';
import { RecuperadorOrmEntity } from '../entities';
import { ecaToDomain } from './eca.orm-mapper';

export const recuperadorToDomain = (o: RecuperadorOrmEntity): Recuperador =>
  new Recuperador({
    id: o.id,
    nombre: o.nombre,
    apellido: o.apellido,
    cedula: o.cedula,
    idEca: o.idEca,
    bancarizado: o.bancarizado,
    estado: o.estado as Estado,
    eca: o.eca ? ecaToDomain(o.eca) : undefined,
  });

export const recuperadorToOrm = (r: Recuperador): RecuperadorOrmEntity => {
  const o = new RecuperadorOrmEntity();
  if (r.id !== undefined) o.id = r.id;
  o.nombre = r.nombre;
  o.apellido = r.apellido;
  o.cedula = r.cedula;
  o.idEca = r.idEca;
  o.bancarizado = r.bancarizado;
  o.estado = r.estado;
  return o;
};
