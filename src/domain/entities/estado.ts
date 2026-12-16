export const ESTADO = {
  ACTIVO: 'ACTIVO',
  INACTIVO: 'INACTIVO',
} as const;

export type Estado = (typeof ESTADO)[keyof typeof ESTADO];
