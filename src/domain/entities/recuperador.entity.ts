import { Cedula } from '../value-objects';
import { Eca } from './eca.entity';
import { ESTADO, Estado } from './estado';

export interface RecuperadorProps {
  id?: number;
  nombre: string;
  apellido: string;
  cedula: string;
  idEca: number;
  bancarizado: boolean;
  estado: Estado;
  eca?: Eca;
}

export class Recuperador {
  id?: number;
  nombre: string;
  apellido: string;
  cedula: string;
  idEca: number;
  bancarizado: boolean;
  estado: Estado;
  eca?: Eca;

  /** Valida la cédula al crear o modificar un recuperador. */
  static create(props: RecuperadorProps): Recuperador {
    return new Recuperador({ ...props, cedula: Cedula.create(props.cedula).value });
  }

  constructor(props: RecuperadorProps) {
    this.id = props.id;
    this.nombre = props.nombre;
    this.apellido = props.apellido;
    this.cedula = props.cedula;
    this.idEca = props.idEca;
    this.bancarizado = props.bancarizado;
    this.estado = props.estado;
    this.eca = props.eca;
  }

  isActive(): boolean {
    return this.estado === ESTADO.ACTIVO;
  }

  deactivate(): void {
    this.estado = ESTADO.INACTIVO;
  }
}
