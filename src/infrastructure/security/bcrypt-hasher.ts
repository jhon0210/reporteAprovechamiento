import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { PasswordHasher } from '../../application/ports/password-hasher.port';
import { EnvVars } from '../config/env.validation';

@Injectable()
export class BcryptHasher implements PasswordHasher {
  private readonly rounds: number;

  constructor(config: ConfigService<EnvVars, true>) {
    this.rounds = config.get('BCRYPT_ROUNDS', { infer: true });
  }

  hash(plain: string): Promise<string> {
    return bcrypt.hash(plain, this.rounds);
  }

  compare(plain: string, hash: string): Promise<boolean> {
    return bcrypt.compare(plain, hash);
  }
}
