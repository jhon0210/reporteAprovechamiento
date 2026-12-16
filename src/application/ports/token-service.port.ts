export interface AccessTokenPayload {
  sub: number;
  usuario: string;
  perfil: string;
}

export interface RefreshTokenPayload {
  sub: number;
  jti: string;
}

export interface SignedRefreshToken {
  token: string;
  jti: string;
  expiresAt: Date;
}

export interface TokenService {
  signAccessToken(payload: AccessTokenPayload): Promise<string>;
  signRefreshToken(userId: number): Promise<SignedRefreshToken>;
  /** Lanza InvalidRefreshTokenError si la firma o la expiración no son válidas. */
  verifyRefreshToken(token: string): Promise<RefreshTokenPayload>;
}
