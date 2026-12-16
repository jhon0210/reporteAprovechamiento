import { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import { EnvVars } from '../infrastructure/config/env.validation';
import { HttpExceptionFilter } from './filters/http-exception.filter';
import { createValidationPipe } from './pipes/validation.pipe';

export const API_PREFIX = 'api/v1';

/** Configuración HTTP compartida entre main.ts y los tests e2e. */
export function configureApp(app: INestApplication, options: { swagger?: boolean } = {}): void {
  const config = app.get<ConfigService<EnvVars, true>>(ConfigService);

  app.setGlobalPrefix(API_PREFIX);
  app.use(helmet());
  app.enableCors({
    origin: config
      .get('FRONTEND_URL', { infer: true })
      .split(',')
      .map((origin) => origin.trim()),
    credentials: true,
  });
  app.useGlobalPipes(createValidationPipe());
  app.useGlobalFilters(new HttpExceptionFilter());

  if (options.swagger) {
    const document = SwaggerModule.createDocument(
      app,
      new DocumentBuilder()
        .setTitle('API Reportes de Aprovechamiento')
        .setDescription(
          'Backend de reportes de ventas de material de aprovechamiento. ' +
            'Autentíquese con POST /auth/login y use el access_token en el botón Authorize.',
        )
        .setVersion('1.0')
        .addBearerAuth()
        .build(),
    );
    SwaggerModule.setup('api/docs', app, document, { useGlobalPrefix: false });
  }
}
