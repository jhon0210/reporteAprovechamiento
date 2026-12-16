import { DataSourceOptions } from 'typeorm';
import {
  CargoOrmEntity,
  EcaOrmEntity,
  MaterialOrmEntity,
  RecuperadorOrmEntity,
  RefreshTokenOrmEntity,
  ReporteOrmEntity,
  RolOrmEntity,
  UsuarioOrmEntity,
} from '../persistence/entities';

export const ORM_ENTITIES = [
  RolOrmEntity,
  CargoOrmEntity,
  UsuarioOrmEntity,
  MaterialOrmEntity,
  EcaOrmEntity,
  RecuperadorOrmEntity,
  ReporteOrmEntity,
  RefreshTokenOrmEntity,
];

export interface DatabaseEnv {
  DB_HOST: string;
  DB_PORT: number;
  DB_USER: string;
  DB_PASSWORD: string;
  DB_NAME: string;
  DB_SYNCHRONIZE: boolean;
  DB_LOGGING: boolean;
}

export function buildDataSourceOptions(env: DatabaseEnv): DataSourceOptions {
  return {
    type: 'postgres',
    host: env.DB_HOST,
    port: env.DB_PORT,
    username: env.DB_USER,
    password: env.DB_PASSWORD,
    database: env.DB_NAME,
    entities: ORM_ENTITIES,
    synchronize: env.DB_SYNCHRONIZE,
    logging: env.DB_LOGGING,
  };
}
