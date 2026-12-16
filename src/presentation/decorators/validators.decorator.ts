import { applyDecorators } from '@nestjs/common';
import { Transform } from 'class-transformer';
import { IsISO8601, IsString, Matches } from 'class-validator';

/** Cédula como string de 5 a 12 dígitos; acepta número y lo normaliza. */
export function IsCedula(): PropertyDecorator {
  return applyDecorators(
    Transform(({ value }: { value: unknown }) => (typeof value === 'number' ? String(value) : value)),
    IsString(),
    Matches(/^\d{5,12}$/, { message: '$property debe contener entre 5 y 12 dígitos' }),
  );
}

/** Fecha calendario válida en formato YYYY-MM-DD. */
export function IsDateOnly(): PropertyDecorator {
  return applyDecorators(
    Matches(/^\d{4}-\d{2}-\d{2}$/, { message: '$property debe tener formato YYYY-MM-DD' }),
    IsISO8601({ strict: true }, { message: '$property debe ser una fecha válida' }),
  );
}
