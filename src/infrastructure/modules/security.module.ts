import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { HASHER, TOKEN_SERVICE } from '../../shared/tokens';
import { BcryptHasher } from '../security/bcrypt-hasher';
import { JwtStrategy } from '../security/jwt.strategy';
import { JwtTokenService } from '../security/jwt-token.service';
import { PersistenceModule } from './persistence.module';

@Module({
  imports: [PassportModule, JwtModule.register({}), PersistenceModule],
  providers: [
    JwtStrategy,
    { provide: HASHER, useClass: BcryptHasher },
    { provide: TOKEN_SERVICE, useClass: JwtTokenService },
  ],
  exports: [HASHER, TOKEN_SERVICE],
})
export class SecurityModule {}
