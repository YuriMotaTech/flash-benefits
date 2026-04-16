import type { BenefitCategory } from '@domain/index';
import type { Transaction } from '@domain/index';
import type { CardRepository } from '../ports/card-repository';
import type { CompanyRepository } from '../ports/company-repository';
import type { PostTransactionHook } from '../ports/post-transaction-hook';
import { NotFoundError } from '../application-error';

export type ProcessPurchaseInput = {
  cardId: string;
  transactionId: string;
  category: BenefitCategory;
  amountCents: number;
  occurredAt: Date;
};

export class ProcessPurchaseUseCase {
  constructor(
    private readonly companies: CompanyRepository,
    private readonly cards: CardRepository,
    private readonly postTransaction: PostTransactionHook,
  ) {}

  async execute(input: ProcessPurchaseInput): Promise<Transaction> {
    const card = await this.cards.findById(input.cardId);
    if (!card) {
      throw new NotFoundError('Card', input.cardId);
    }

    const company = await this.companies.findById(card.companyId);
    if (!company) {
      throw new NotFoundError('Company', card.companyId);
    }

    const tx = card.requestPurchase(company, {
      id: input.transactionId,
      category: input.category,
      amountCents: input.amountCents,
      occurredAt: input.occurredAt,
    });

    await this.cards.save(card);
    await this.postTransaction.notify(tx);
    return tx;
  }
}
