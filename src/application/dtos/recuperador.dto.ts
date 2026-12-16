import { Estado } from '../../domain/entities/estado';
import { EcaOutput } from './eca.dto';

export interface RecuperadorOutput {
  id_recuperador: number;
  nombre: string;
  apellido: string;
  cedula: string;
  bancarizado: boolean;
  estado: Estado;
  id_eca: number;
  nomEca: string | null;
  eca: EcaOutput | null;
}

export interface CreateRecuperadorInput {
  nombre: string;
  apellido: string;
  cedula: string;
  id_eca: number;
  bancarizado: boolean;
}

export type UpdateRecuperadorInput = Partial<CreateRecuperadorInput>;

export interface ListRecuperadoresInput {
  page: number;
  limit: number;
  estado?: Estado;
}
