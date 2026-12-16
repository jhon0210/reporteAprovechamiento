import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
  ECA_REPOSITORY,
  MATERIAL_REPOSITORY,
  RECUPERADOR_REPOSITORY,
  REFRESH_TOKEN_REPOSITORY,
  REPORTE_REPOSITORY,
  USUARIO_REPOSITORY,
} from '../../shared/tokens';
import { ORM_ENTITIES } from '../config/database.config';
import { TypeOrmEcaRepository } from '../persistence/repositories/typeorm-eca.repository';
import { TypeOrmMaterialRepository } from '../persistence/repositories/typeorm-material.repository';
import { TypeOrmRecuperadorRepository } from '../persistence/repositories/typeorm-recuperador.repository';
import { TypeOrmRefreshTokenRepository } from '../persistence/repositories/typeorm-refresh-token.repository';
import { TypeOrmReporteRepository } from '../persistence/repositories/typeorm-reporte.repository';
import { TypeOrmUsuarioRepository } from '../persistence/repositories/typeorm-usuario.repository';

const repositories = [
  { provide: MATERIAL_REPOSITORY, useClass: TypeOrmMaterialRepository },
  { provide: USUARIO_REPOSITORY, useClass: TypeOrmUsuarioRepository },
  { provide: ECA_REPOSITORY, useClass: TypeOrmEcaRepository },
  { provide: RECUPERADOR_REPOSITORY, useClass: TypeOrmRecuperadorRepository },
  { provide: REPORTE_REPOSITORY, useClass: TypeOrmReporteRepository },
  { provide: REFRESH_TOKEN_REPOSITORY, useClass: TypeOrmRefreshTokenRepository },
];

@Module({
  imports: [TypeOrmModule.forFeature(ORM_ENTITIES)],
  providers: repositories,
  exports: repositories.map((r) => r.provide),
})
export class PersistenceModule {}
