import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtAuthGuard } from './presentation/guards/jwt-auth.guard';
import { RolesGuard } from './presentation/guards/roles.guard';
import { LoggingInterceptor } from './presentation/interceptors/logging.interceptor';
import { buildDataSourceOptions } from './infrastructure/config/database.config';
import { EnvVars, envValidationSchema } from './infrastructure/config/env.validation';
import { AuthModule } from './infrastructure/modules/auth.module';
import { EcasModule } from './infrastructure/modules/ecas.module';
import { MaterialesModule } from './infrastructure/modules/materiales.module';
import { RecuperadoresModule } from './infrastructure/modules/recuperadores.module';
import { ReportesModule } from './infrastructure/modules/reportes.module';
import { UsuariosModule } from './infrastructure/modules/usuarios.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: process.env.NODE_ENV === 'test' ? ['.env.test', '.env'] : ['.env'],
      validationSchema: envValidationSchema,
      validationOptions: { abortEarly: false },
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<EnvVars, true>) =>
        buildDataSourceOptions({
          DB_HOST: config.get('DB_HOST', { infer: true }),
          DB_PORT: config.get('DB_PORT', { infer: true }),
          DB_USER: config.get('DB_USER', { infer: true }),
          DB_PASSWORD: config.get('DB_PASSWORD', { infer: true }),
          DB_NAME: config.get('DB_NAME', { infer: true }),
          DB_SYNCHRONIZE: config.get('DB_SYNCHRONIZE', { infer: true }),
          DB_LOGGING: config.get('DB_LOGGING', { infer: true }),
        }),
    }),
    ThrottlerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<EnvVars, true>) => ({
        throttlers: [
          {
            ttl: 60_000,
            limit: 100,
            skipIf: () => config.get('THROTTLE_DISABLED', { infer: true }),
          },
        ],
      }),
    }),
    AuthModule,
    MaterialesModule,
    UsuariosModule,
    EcasModule,
    RecuperadoresModule,
    ReportesModule,
  ],
  providers: [
    // Orden de ejecución: throttling -> autenticación -> autorización por rol.
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
    { provide: APP_INTERCEPTOR, useClass: LoggingInterceptor },
  ],
})
export class AppModule {}
