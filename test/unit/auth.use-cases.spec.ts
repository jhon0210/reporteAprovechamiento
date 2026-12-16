import { PasswordHasher } from '../../src/application/ports/password-hasher.port';
import { TokenService } from '../../src/application/ports/token-service.port';
import { LoginUseCase } from '../../src/application/use-cases/auth/login.use-case';
import { LogoutUseCase } from '../../src/application/use-cases/auth/logout.use-case';
import { RefreshTokenUseCase } from '../../src/application/use-cases/auth/refresh-token.use-case';
import { RefreshToken } from '../../src/domain/entities/refresh-token.entity';
import { InvalidCredentialsError, InvalidRefreshTokenError } from '../../src/domain/errors';
import { makeUsuario, mockRefreshRepo, mockUsuarioRepo } from './helpers/factories';

describe('Casos de uso de autenticación', () => {
  const usuarios = mockUsuarioRepo();
  const refreshTokens = mockRefreshRepo();
  const hasher: jest.Mocked<PasswordHasher> = { hash: jest.fn(), compare: jest.fn() };
  const tokens: jest.Mocked<TokenService> = {
    signAccessToken: jest.fn(),
    signRefreshToken: jest.fn(),
    verifyRefreshToken: jest.fn(),
  };

  beforeEach(() => {
    jest.resetAllMocks();
    tokens.signAccessToken.mockResolvedValue('access.jwt');
    tokens.signRefreshToken.mockResolvedValue({
      token: 'refresh.jwt',
      jti: 'jti-1',
      expiresAt: new Date(Date.now() + 60_000),
    });
  });

  describe('LoginUseCase', () => {
    const useCase = new LoginUseCase(usuarios, hasher, tokens, refreshTokens);

    it('retorna tokens y datos básicos sin exponer la clave', async () => {
      usuarios.findByUsuario.mockResolvedValue(makeUsuario());
      hasher.compare.mockResolvedValue(true);

      const result = await useCase.execute({ usuario: 'operario1', clave: 'Operario123*' });

      expect(result.access_token).toBe('access.jwt');
      expect(result.refresh_token).toBe('refresh.jwt');
      expect(result.user).toMatchObject({ id_user: 2, usuario: 'operario1', perfil: 'Operario' });
      expect(JSON.stringify(result)).not.toMatch(/clave|hash-secreto/);
      expect(refreshTokens.save).toHaveBeenCalledTimes(1);
    });

    it('rechaza una clave incorrecta', async () => {
      usuarios.findByUsuario.mockResolvedValue(makeUsuario());
      hasher.compare.mockResolvedValue(false);
      await expect(useCase.execute({ usuario: 'operario1', clave: 'mala' })).rejects.toBeInstanceOf(
        InvalidCredentialsError,
      );
      expect(tokens.signAccessToken).not.toHaveBeenCalled();
    });

    it('rechaza un usuario inexistente con el mismo error', async () => {
      usuarios.findByUsuario.mockResolvedValue(null);
      await expect(useCase.execute({ usuario: 'nadie', clave: 'x' })).rejects.toBeInstanceOf(
        InvalidCredentialsError,
      );
    });
  });

  describe('RefreshTokenUseCase', () => {
    const useCase = new RefreshTokenUseCase(usuarios, tokens, refreshTokens);

    it('emite un nuevo access_token con un refresh vigente', async () => {
      tokens.verifyRefreshToken.mockResolvedValue({ sub: 2, jti: 'jti-1' });
      refreshTokens.findByJti.mockResolvedValue(new RefreshToken('jti-1', 2, new Date(Date.now() + 60_000)));
      usuarios.findById.mockResolvedValue(makeUsuario());

      await expect(useCase.execute({ refresh_token: 'refresh.jwt' })).resolves.toEqual({
        access_token: 'access.jwt',
      });
    });

    it('rechaza un refresh revocado', async () => {
      tokens.verifyRefreshToken.mockResolvedValue({ sub: 2, jti: 'jti-1' });
      refreshTokens.findByJti.mockResolvedValue(
        new RefreshToken('jti-1', 2, new Date(Date.now() + 60_000), new Date()),
      );
      await expect(useCase.execute({ refresh_token: 'refresh.jwt' })).rejects.toBeInstanceOf(
        InvalidRefreshTokenError,
      );
    });

    it('rechaza un refresh desconocido', async () => {
      tokens.verifyRefreshToken.mockResolvedValue({ sub: 2, jti: 'otro' });
      refreshTokens.findByJti.mockResolvedValue(null);
      await expect(useCase.execute({ refresh_token: 'refresh.jwt' })).rejects.toBeInstanceOf(
        InvalidRefreshTokenError,
      );
    });
  });

  describe('LogoutUseCase', () => {
    const useCase = new LogoutUseCase(tokens, refreshTokens);

    it('revoca el refresh token propio', async () => {
      tokens.verifyRefreshToken.mockResolvedValue({ sub: 2, jti: 'jti-1' });
      await useCase.execute({ refresh_token: 'refresh.jwt', userId: 2 });
      expect(refreshTokens.revoke).toHaveBeenCalledWith('jti-1');
    });

    it('no revoca el token de otro usuario', async () => {
      tokens.verifyRefreshToken.mockResolvedValue({ sub: 9, jti: 'jti-9' });
      await useCase.execute({ refresh_token: 'ajeno.jwt', userId: 2 });
      expect(refreshTokens.revoke).not.toHaveBeenCalled();
    });

    it('es idempotente ante un token inválido', async () => {
      tokens.verifyRefreshToken.mockRejectedValue(new InvalidRefreshTokenError());
      await expect(useCase.execute({ refresh_token: 'basura', userId: 2 })).resolves.toBeUndefined();
    });
  });
});
