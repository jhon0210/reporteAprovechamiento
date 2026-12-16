import 'dotenv/config';
import { join } from 'path';
import { DataSource } from 'typeorm';
import { buildDataSourceOptions } from './database.config';
import { EnvVars, envValidationSchema } from './env.validation';

const result = envValidationSchema.validate(process.env, {
  allowUnknown: true,
  abortEarly: false,
});
if (result.error) {
  throw new Error(`Variables de entorno inválidas para la CLI de TypeORM: ${result.error.message}`);
}
const env: EnvVars = result.value;

/** DataSource usado únicamente por la CLI (migraciones y seeders). */
export default new DataSource({
  ...buildDataSourceOptions(env),
  migrations: [join(process.cwd(), 'migrations', '*.ts')],
  migrationsTableName: 'typeorm_migrations',
});
