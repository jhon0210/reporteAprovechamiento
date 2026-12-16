import { InvalidValueError } from '../errors';

export class Cantidad {
  private constructor(public readonly value: number) {}

  static create(raw: number): Cantidad {
    if (typeof raw !== 'number' || !Number.isFinite(raw) || raw <= 0) {
      throw new InvalidValueError('La cantidad debe ser un número mayor a 0');
    }
    return new Cantidad(raw);
  }
}
