import { BenefitCategory } from '@domain/index';
import { Card } from '@domain/index';
import { Transaction, TransactionStatus } from '@domain/index';
import { cardToDomain, cardToPlain } from './card.mapper';
import type { CardDoc } from '../schemas/card.schema';

describe('card.mapper', () => {
  it('round-trips balances and transactions', () => {
    const at = new Date('2026-04-01T12:00:00.000Z');
    const card = Card.rehydrate(
      'card-1',
      'co-1',
      'em-1',
      true,
      { [BenefitCategory.MEAL]: 5_000 },
      [
        new Transaction(
          'tx-1',
          'card-1',
          BenefitCategory.MEAL,
          500,
          TransactionStatus.APPROVED,
          at,
        ),
      ],
    );

    const plain = cardToPlain(card);
    const doc = plain as unknown as CardDoc;
    const again = cardToDomain(doc);

    expect(again.id).toBe(card.id);
    expect(again.getBalance(BenefitCategory.MEAL)).toBe(
      card.getBalance(BenefitCategory.MEAL),
    );
    expect(again.getTransactions()).toHaveLength(1);
    expect(again.getTransactions()[0].amountCents).toBe(500);
  });
});
