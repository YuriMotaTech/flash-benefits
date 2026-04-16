import type { BenefitCategory } from './benefit-category';

export enum TransactionStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

export class Transaction {
  constructor(
    public readonly id: string,
    public readonly cardId: string,
    public readonly category: BenefitCategory,
    public readonly amountCents: number,
    public readonly status: TransactionStatus,
    public readonly occurredAt: Date,
  ) {}
}
