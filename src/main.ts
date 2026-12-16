import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { EnvVars } from './infrastructure/config/env.validation';
import { configureApp } from './presentation/bootstrap';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  configureApp(app, { swagger: true });

  const port = app.get<ConfigService<EnvVars, true>>(ConfigService).get('PORT', { infer: true });
  await app.listen(port);
  Logger.log(`API en http://localhost:${port}/api/v1 — Swagger en http://localhost:${port}/api/docs`, 'Bootstrap');
}

void bootstrap();
