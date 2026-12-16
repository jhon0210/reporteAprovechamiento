import { CallHandler, ExecutionContext, Injectable, Logger, NestInterceptor } from '@nestjs/common';
import { Request, Response } from 'express';
import { Observable, tap } from 'rxjs';

/** Log estructurado por petición. No registra body ni cabeceras (evita filtrar claves/tokens). */
@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const http = context.switchToHttp();
    const request = http.getRequest<Request & { user?: { id: number } }>();
    const started = Date.now();

    return next.handle().pipe(
      tap(() => {
        this.logger.log(
          JSON.stringify({
            method: request.method,
            path: request.originalUrl.split('?')[0],
            status: http.getResponse<Response>().statusCode,
            ms: Date.now() - started,
            userId: request.user?.id ?? null,
          }),
        );
      }),
    );
  }
}
