export const ROLES = {
  ADMIN: 'Administrador',
  OPERARIO: 'Operario',
} as const;

export type RoleName = (typeof ROLES)[keyof typeof ROLES];
