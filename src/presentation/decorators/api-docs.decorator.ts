import { applyDecorators, Type } from '@nestjs/common';
import { ApiExtraModels, ApiOkResponse, ApiResponse, getSchemaPath } from '@nestjs/swagger';
import { ErrorResponseDto, PaginationMetaDto } from '../dtos/common.dto';

const DESCRIPTIONS: Record<number, string> = {
  400: 'Solicitud inválida (validación de datos)',
  401: 'No autenticado: token ausente, inválido o expirado',
  403: 'Sin permisos para esta acción (rol insuficiente)',
  404: 'Recurso no encontrado',
  409: 'Conflicto: registro duplicado',
  422: 'Regla de negocio incumplida',
  429: 'Demasiadas solicitudes',
};

/** Documenta los códigos de error con el formato uniforme { statusCode, message, error, timestamp, path }. */
export function ApiCommonErrors(...codes: number[]): MethodDecorator & ClassDecorator {
  return applyDecorators(
    ...codes.map((status) =>
      ApiResponse({ status, description: DESCRIPTIONS[status], type: ErrorResponseDto }),
    ),
  );
}

export function ApiPaginatedResponse<T extends Type<unknown>>(model: T): MethodDecorator {
  return applyDecorators(
    ApiExtraModels(PaginationMetaDto, model),
    ApiOkResponse({
      schema: {
        properties: {
          data: { type: 'array', items: { $ref: getSchemaPath(model) } },
          meta: { $ref: getSchemaPath(PaginationMetaDto) },
        },
      },
    }),
  );
}
