import { AuthenticatedUser } from './auth.dto';

export interface ReporteOutput {
  consecutivo: number;
  id_mat: number;
  nomMaterial: string | null;
  cantidad: number;
  valor: number;
  id_user: number;
  id_eca: number;
  nomEca: string | null;
  id_recuperador: number | null;
  FechaRegistro: string;
  FechaVenta: string;
}

export interface CreateReporteInput {
  id_mat: number;
  cantidad: number;
  valor: number;
  /** Se resuelve el id_eca desde el recuperador activo con esta cédula. */
  cedula_recuperador?: string;
  /** Alternativa directa: la ECA debe existir y estar activa. */
  id_eca?: number;
  FechaVenta?: string;
  id_user: number;
}

export interface ListReportesInput {
  page: number;
  limit: number;
  id_mat?: number;
  id_eca?: number;
  desde?: string;
  hasta?: string;
  requester: AuthenticatedUser;
}

export interface ResumenReportesInput {
  desde?: string;
  hasta?: string;
  requester: AuthenticatedUser;
}

export interface ResumenReportesOutput {
  total_cantidad: number;
  total_valor: number;
  total_reportes: number;
  desde: string | null;
  hasta: string | null;
}
