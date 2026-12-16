import { Estado } from '../../domain/entities/estado';

export interface EcaOutput {
  id_eca: number;
  nomEca: string;
  direccion: string;
  comuna: string;
  estado: Estado;
  categoria: string;
  ruta: string;
  macroruta: string;
}

export interface CreateEcaInput {
  nomEca: string;
  direccion: string;
  comuna: string;
  estado?: Estado;
  categoria: string;
  ruta: string;
  macroruta: string;
}

export type UpdateEcaInput = Partial<CreateEcaInput>;

export interface ListEcasInput {
  page: number;
  limit: number;
  estado?: Estado;
}
