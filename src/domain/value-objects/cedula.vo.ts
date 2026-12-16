import { InvalidValueError } from '../errors';

export class Cedula {
  private constructor(public readonly value: string) {}

  static create(raw: string | number): Cedula {
    const value = String(raw).trim();
    if (!/^\d{5,12}$/.test(value)) {
      throw new InvalidValueError('La cédula debe contener entre 5 y 12 dígitos');
    }
    return new Cedula(value);
  }

  equals(other: Cedula): boolean {
    return this.value === other.value;
  }
}
