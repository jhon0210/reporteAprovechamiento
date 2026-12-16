import { Cantidad, Dinero } from '../value-objects';

export interface ReporteProps {
  consecutivo?: number;
  idMat: number;
  cantidad: number;
  valor: number;
  idUser: number;
  idEca: number;
  idRecuperador: number | null;
  fechaRegistro: string;
  fechaVenta: string;
  /** Datos de lectura (joins), no se persisten. */
  nomMaterial?: string;
  nomEca?: string;
}

export class Reporte {
  consecutivo?: number;
  idMat: number;
  cantidad: number;
  valor: number;
  idUser: number;
  idEca: number;
  idRecuperador: number | null;
  fechaRegistro: string;
  fechaVenta: string;
  nomMaterial?: string;
  nomEca?: string;

  /** Valida invariantes (cantidad > 0, valor > 0) al crear un reporte nuevo. */
  static create(props: ReporteProps): Reporte {
    return new Reporte({
      ...props,
      cantidad: Cantidad.create(props.cantidad).value,
      valor: Dinero.create(props.valor).value,
    });
  }

  constructor(props: ReporteProps) {
    this.consecutivo = props.consecutivo;
    this.idMat = props.idMat;
    this.cantidad = props.cantidad;
    this.valor = props.valor;
    this.idUser = props.idUser;
    this.idEca = props.idEca;
    this.idRecuperador = props.idRecuperador;
    this.fechaRegistro = props.fechaRegistro;
    this.fechaVenta = props.fechaVenta;
    this.nomMaterial = props.nomMaterial;
    this.nomEca = props.nomEca;
  }
}
