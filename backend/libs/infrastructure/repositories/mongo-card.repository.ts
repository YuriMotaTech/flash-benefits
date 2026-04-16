import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { Model } from 'mongoose';
import { BenefitCategory } from '@domain/index';
import type { Card } from '@domain/index';
import type { CardRepository } from '@application/ports/card-repository';
import { CardBalanceCache } from '../cache/card-balance.cache';
import { cardToDomain, cardToPlain } from '../persistence/mongo/mappers/card.mapper';
import { CardDoc } from '../persistence/mongo/schemas/card.schema';

@Injectable()
export class MongoCardRepository implements CardRepository {
  constructor(
    @InjectModel(CardDoc.name) private readonly model: Model<CardDoc>,
    private readonly balanceCache: CardBalanceCache,
  ) {}

  async save(card: Card): Promise<void> {
    const plain = cardToPlain(card);
    await this.model
      .findOneAndReplace({ _id: plain._id }, plain, {
        upsert: true,
        runValidators: true,
      })
      .exec();

    const snapshot = {} as Record<BenefitCategory, number>;
    for (const c of Object.values(BenefitCategory)) {
      snapshot[c] = card.getBalance(c);
    }
    await this.balanceCache.setBalances(card.id, snapshot);
  }

  async findById(id: string): Promise<Card | null> {
    const doc = await this.model.findOne({ _id: id }).lean().exec();
    if (!doc) {
      return null;
    }
    return cardToDomain(doc as CardDoc);
  }
}
