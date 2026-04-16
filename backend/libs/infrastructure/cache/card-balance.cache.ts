import { Inject, Injectable } from '@nestjs/common';
import type Redis from 'ioredis';
import { BenefitCategory } from '@domain/index';
import { REDIS_CLIENT } from '../injection-tokens';

const KEY_PREFIX = 'flash-benefits:card:';

@Injectable()
export class CardBalanceCache {
  constructor(@Inject(REDIS_CLIENT) private readonly redis: Redis) {}

  private key(cardId: string): string {
    return `${KEY_PREFIX}${cardId}:balances`;
  }

  async setBalances(
    cardId: string,
    balances: Record<BenefitCategory, number>,
  ): Promise<void> {
    await this.redis.set(this.key(cardId), JSON.stringify(balances));
  }

  async invalidate(cardId: string): Promise<void> {
    await this.redis.del(this.key(cardId));
  }
}
