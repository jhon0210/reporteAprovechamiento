import { InvalidValueError } from '../../src/domain/errors';
import { Cantidad, Cedula, Dinero } from '../../src/domain/value-objects';
import { isValidISODate } from '../../src/shared/utils/date.util';

describe('Value objects', () => {
  it('Cedula acepta 5-12 dígitos (string o número) y rechaza el resto', () => {
    expect(Cedula.create('1020304050').value).toBe('1020304050');
    expect(Cedula.create(43123456).value).toBe('43123456');
    for (const bad of ['1234', '1234567890123', '12ab56', '', ' ']) {
      expect(() => Cedula.create(bad)).toThrow(InvalidValueError);
    }
  });

  it('Cantidad exige un número positivo y finito', () => {
    expect(Cantidad.create(0.5).value).toBe(0.5);
    for (const bad of [0, -1, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(() => Cantidad.create(bad)).toThrow(InvalidValueError);
    }
  });

  it('Dinero exige un entero positivo dentro del rango int4', () => {
    expect(Dinero.create(1000).value).toBe(1000);
    for (const bad of [0, -1, 1.5, 2_147_483_648]) {
      expect(() => Dinero.create(bad)).toThrow(InvalidValueError);
    }
  });

  it('isValidISODate valida fechas calendario reales', () => {
    expect(isValidISODate('2026-12-15')).toBe(true);
    expect(isValidISODate('2026-02-31')).toBe(false);
    expect(isValidISODate('15/12/2026')).toBe(false);
  });
});
