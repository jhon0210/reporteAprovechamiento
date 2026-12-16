export function requireId(id: number | undefined, entity = 'entidad'): number {
  if (id === undefined) {
    throw new Error(`La ${entity} no ha sido persistida (id indefinido)`);
  }
  return id;
}
