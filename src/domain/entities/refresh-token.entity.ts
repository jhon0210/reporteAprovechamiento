export class RefreshToken {
  constructor(
    public readonly jti: string,
    public readonly idUser: number,
    public readonly expiresAt: Date,
    public readonly revokedAt: Date | null = null,
  ) {}

  isUsable(now: Date = new Date()): boolean {
    return this.revokedAt === null && this.expiresAt.getTime() > now.getTime();
  }
}
