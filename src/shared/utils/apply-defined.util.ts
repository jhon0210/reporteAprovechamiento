/** Copia al destino solo las propiedades definidas del parche (semántica de actualización parcial). */
export function applyDefined<T extends object>(target: T, patch: Partial<T>): void {
  for (const key of Object.keys(patch) as Array<keyof T>) {
    const value = patch[key];
    if (value !== undefined) {
      target[key] = value;
    }
  }
}
