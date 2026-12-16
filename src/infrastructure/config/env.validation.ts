import * as Joi from 'joi';

export interface EnvVars {
  NODE_ENV: 'development' | 'test' | 'production';
  PORT: number;
  DB_HOST: string;
  DB_PORT: number;
  DB_USER: string;
  DB_PASSWORD: string;
  DB_NAME: string;
  DB_SYNCHRONIZE: boolean;
  DB_LOGGING: boolean;
  JWT_SECRET: string;
  JWT_EXPIRES_IN: string;
  JWT_REFRESH_SECRET: string;
  JWT_REFRESH_EXPIRES_IN: string;
  FRONTEND_URL: string;
  BCRYPT_ROUNDS: number;
  THROTTLE_DISABLED: boolean;
  APP_TIMEZONE: string;
}

/** La app no arranca si falta una variable crítica o tiene un valor inválido. */
export const envValidationSchema = Joi.object<EnvVars>({
  NODE_ENV: Joi.string().valid('development', 'test', 'production').default('development'),
  PORT: Joi.number().port().default(3000),
  DB_HOST: Joi.string().required(),
  DB_PORT: Joi.number().port().default(5432),
  DB_USER: Joi.string().required(),
  DB_PASSWORD: Joi.string().required(),
  DB_NAME: Joi.string().required(),
  DB_SYNCHRONIZE: Joi.boolean().default(false).when('NODE_ENV', {
    is: 'production',
    then: Joi.boolean().valid(false),
  }),
  DB_LOGGING: Joi.boolean().default(false),
  JWT_SECRET: Joi.string().min(16).required(),
  JWT_EXPIRES_IN: Joi.string().default('15m'),
  JWT_REFRESH_SECRET: Joi.string().min(16).invalid(Joi.ref('JWT_SECRET')).required(),
  JWT_REFRESH_EXPIRES_IN: Joi.string().default('7d'),
  FRONTEND_URL: Joi.string().required(),
  BCRYPT_ROUNDS: Joi.number().integer().min(4).max(15).default(10),
  THROTTLE_DISABLED: Joi.boolean().default(false),
  APP_TIMEZONE: Joi.string().default('America/Bogota'),
});
