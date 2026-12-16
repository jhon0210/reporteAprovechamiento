import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { RefreshToken } from '../../../domain/entities/refresh-token.entity';
import { RefreshTokenRepository } from '../../../domain/repositories/refresh-token.repository';
import { RefreshTokenOrmEntity } from '../entities';

@Injectable()
export class TypeOrmRefreshTokenRepository implements RefreshTokenRepository {
  constructor(
    @InjectRepository(RefreshTokenOrmEntity)
    private readonly repo: Repository<RefreshTokenOrmEntity>,
  ) {}

  async save(token: RefreshToken): Promise<void> {
    await this.repo.insert({
      jti: token.jti,
      idUser: token.idUser,
      expiresAt: token.expiresAt,
      revokedAt: token.revokedAt,
    });
  }

  async findByJti(jti: string): Promise<RefreshToken | null> {
    const row = await this.repo.findOne({ where: { jti } });
    return row ? new RefreshToken(row.jti, row.idUser, row.expiresAt, row.revokedAt) : null;
  }

  async revoke(jti: string): Promise<void> {
    await this.repo.update({ jti, revokedAt: IsNull() }, { revokedAt: new Date() });
  }
}
