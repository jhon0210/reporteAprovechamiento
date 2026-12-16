import { ArgumentsHost, Catch, ExceptionFilter, HttpException, Logger } from '@nestjs/common';
import { Request, Response } from 'express';
import {
  BadRequestDomainError,
  ConflictDomainError,
  DomainError,
  ForbiddenDomainError,
  NotFoundDomainError,
  UnauthorizedDomainError,
  UnprocessableDomainError,
} from '../../domain/errors';

const STATUS_TEXT: Record<number, string> = {
  400: 'Bad Request',
  401: 'Unauthorized',
  403: 'Forbidden',
  404: 'Not Found',
  409: 'Conflict',
  422: 'Unprocessable Entity',
  429: 'Too Many Requests',
  500: 'Internal Server Error',
};

interface ErrorBody {
  statusCode: number;
  message: string | string[];
  error: string;
}

/** Unifica toda respuesta de error en { statusCode, message, error, timestamp, path }. */
@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const request = ctx.getRequest<Request>();
    const response = ctx.getResponse<Response>();
    const body = this.toBody(exception);

    if (body.statusCode >= 500) {
      const stack = exception instanceof Error ? exception.stack : String(exception);
      this.logger.error(`${request.method} ${request.originalUrl}`, stack);
    }

    response.status(body.statusCode).json({
      ...body,
      timestamp: new Date().toISOString(),
      path: request.originalUrl,
    });
  }

  private toBody(exception: unknown): ErrorBody {
    if (exception instanceof DomainError) {
      const statusCode = this.domainStatus(exception);
      return { statusCode, message: exception.message, error: STATUS_TEXT[statusCode] };
    }

    if (exception instanceof HttpException) {
      const statusCode = exception.getStatus();
      const res = exception.getResponse();
      const message =
        typeof res === 'string' ? res : ((res as { message?: string | string[] }).message ?? exception.message);
      return { statusCode, message, error: STATUS_TEXT[statusCode] ?? exception.name };
    }

    // Errores del driver PostgreSQL que escapan a las validaciones previas (carreras, rangos).
    const pgCode = (exception as { code?: unknown } | null)?.code;
    if (pgCode === '23505') {
      return { statusCode: 409, message: 'Registro duplicado', error: STATUS_TEXT[409] };
    }
    if (pgCode === '23503') {
      return { statusCode: 422, message: 'Referencia a un registro inexistente', error: STATUS_TEXT[422] };
    }
    if (pgCode === '22003' || pgCode === '22P02') {
      return { statusCode: 400, message: 'Valor numérico inválido o fuera de rango', error: STATUS_TEXT[400] };
    }

    return { statusCode: 500, message: 'Error interno del servidor', error: STATUS_TEXT[500] };
  }

  private domainStatus(error: DomainError): number {
    if (error instanceof NotFoundDomainError) return 404;
    if (error instanceof ConflictDomainError) return 409;
    if (error instanceof UnprocessableDomainError) return 422;
    if (error instanceof UnauthorizedDomainError) return 401;
    if (error instanceof ForbiddenDomainError) return 403;
    if (error instanceof BadRequestDomainError) return 400;
    return 400;
  }
}
