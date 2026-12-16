import { RefreshToken } from '../entities/refresh-token.entity';

export interface RefreshTokenRepository {
  save(token: RefreshToken): Promise<void>;
  findByJti(jti: string): Promise<RefreshToken | null>;
  revoke(jti: string): Promise<void>;
}
