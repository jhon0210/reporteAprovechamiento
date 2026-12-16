import { InvalidValueError } from '../errors';

const MAX_INT = 2_147_483_647;

/** Valor monetario en pesos enteros (columna "valor" es int). */
export class Dinero {
  private constructor(public readonly value: number) {}

  static create(raw: number): Dinero {
    if (!Number.isInteger(raw) || raw <= 0 || raw > MAX_INT) {
      throw new InvalidValueError('El valor debe ser un entero mayor a 0');
    }
    return new Dinero(raw);
  }
}
