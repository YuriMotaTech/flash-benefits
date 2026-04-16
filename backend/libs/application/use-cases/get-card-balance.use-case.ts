import { BenefitCategory } from '@domain/index';
import type { CardRepository } from '../ports/card-repository';
import { NotFoundError } from '../application-error';

export type GetCardBalanceInput = {
  cardId: string;
  category?: BenefitCategory;
};

export type GetCardBalanceResult =
  | { scope: 'single'; cents: number }
  | {
      scope: 'all';
      balances: Record<BenefitCategory, number>;
    };

export class GetCardBalanceUseCase {
  constructor(private readonly cards: CardRepository) {}

  async execute(input: GetCardBalanceInput): Promise<GetCardBalanceResult> {
    const card = await this.cards.findById(input.cardId);
    if (!card) {
      throw new NotFoundError('Card', input.cardId);
    }

    if (input.category !== undefined) {
      return {
        scope: 'single',
        cents: card.getBalance(input.category),
      };
    }

    const balances = {} as Record<BenefitCategory, number>;
    for (const c of Object.values(BenefitCategory)) {
      balances[c] = card.getBalance(c);
    }
    return { scope: 'all', balances };
  }
}
