import { Module } from '@nestjs/common';
import { GetProfileUseCase } from '../../application/use-cases/auth/get-profile.use-case';
import { LoginUseCase } from '../../application/use-cases/auth/login.use-case';
import { LogoutUseCase } from '../../application/use-cases/auth/logout.use-case';
import { RefreshTokenUseCase } from '../../application/use-cases/auth/refresh-token.use-case';
import { AuthController } from '../../presentation/controllers/auth.controller';
import {
  HASHER,
  REFRESH_TOKEN_REPOSITORY,
  TOKEN_SERVICE,
  USUARIO_REPOSITORY,
} from '../../shared/tokens';
import { PersistenceModule } from './persistence.module';
import { provideUseCase } from './provide-use-case';
import { SecurityModule } from './security.module';

@Module({
  imports: [PersistenceModule, SecurityModule],
  controllers: [AuthController],
  providers: [
    provideUseCase(LoginUseCase, [USUARIO_REPOSITORY, HASHER, TOKEN_SERVICE, REFRESH_TOKEN_REPOSITORY]),
    provideUseCase(RefreshTokenUseCase, [USUARIO_REPOSITORY, TOKEN_SERVICE, REFRESH_TOKEN_REPOSITORY]),
    provideUseCase(LogoutUseCase, [TOKEN_SERVICE, REFRESH_TOKEN_REPOSITORY]),
    provideUseCase(GetProfileUseCase, [USUARIO_REPOSITORY]),
  ],
})
export class AuthModule {}
