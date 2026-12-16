import { ESTADO, Estado } from './estado';

export interface EcaProps {
  id?: number;
  nomEca: string;
  direccion: string;
  comuna: string;
  estado: Estado;
  categoria: string;
  ruta: string;
  macroruta: string;
}

export class Eca {
  id?: number;
  nomEca: string;
  direccion: string;
  comuna: string;
  estado: Estado;
  categoria: string;
  ruta: string;
  macroruta: string;

  constructor(props: EcaProps) {
    this.id = props.id;
    this.nomEca = props.nomEca;
    this.direccion = props.direccion;
    this.comuna = props.comuna;
    this.estado = props.estado;
    this.categoria = props.categoria;
    this.ruta = props.ruta;
    this.macroruta = props.macroruta;
  }

  isActive(): boolean {
    return this.estado === ESTADO.ACTIVO;
  }

  deactivate(): void {
    this.estado = ESTADO.INACTIVO;
  }
}
