import { BenefitCategory } from './benefit-category';
import { Company } from './company';
import { utcDayKey, utcMonthKey } from './date-utc';
import { DomainError } from './domain-error';
import { Transaction, TransactionStatus } from './transaction';

export type InitialBalances = Partial<Record<BenefitCategory, number>>;

export class Card {
  constructor(
    public readonly id: string,
    public readonly companyId: string,
    public readonly employeeId: string,
    public active: boolean,
    private readonly balanceByCategory: Map<BenefitCategory, number>,
    private readonly transactions: Transaction[],
  ) {}

  static create(
    id: string,
    companyId: string,
    employeeId: string,
    active: boolean,
    initialBalances: InitialBalances,
    transactions: Transaction[] = [],
  ): Card {
    const balances = Card.buildBalanceMap(initialBalances);
    return new Card(id, companyId, employeeId, active, balances, [
      ...transactions,
    ]);
  }

  /**
   * Rebuilds a card from persistence (Mongo, etc.) including prior approved transactions.
   */
  static rehydrate(
    id: string,
    companyId: string,
    employeeId: string,
    active: boolean,
    balances: InitialBalances,
    transactions: Transaction[],
  ): Card {
    const map = Card.buildBalanceMap(balances);
    return new Card(id, companyId, employeeId, active, map, [...transactions]);
  }

  private static buildBalanceMap(
    initialBalances: InitialBalances,
  ): Map<BenefitCategory, number> {
    const balances = new Map<BenefitCategory, number>();
    for (const [key, cents] of Object.entries(initialBalances)) {
      if (cents === undefined) continue;
      if (!Number.isInteger(cents) || cents < 0) {
        throw new DomainError(
          'INVALID_AMOUNT',
          'Balance must be a non-negative integer (cents)',
        );
      }
      balances.set(key as BenefitCategory, cents);
    }
    return balances;
  }

  getBalance(category: BenefitCategory): number {
    return this.balanceByCategory.get(category) ?? 0;
  }

  getTransactions(): readonly Transaction[] {
    return this.transactions;
  }

  requestPurchase(
    company: Company,
    params: {
      id: string;
      category: BenefitCategory;
      amountCents: number;
      occurredAt: Date;
    },
  ): Transaction {
    if (company.id !== this.companyId) {
      throw new DomainError(
        'COMPANY_MISMATCH',
        'Company does not match this card',
      );
    }
    if (!company.active) {
      throw new DomainError('COMPANY_INACTIVE', 'Company is not active');
    }
    if (!this.active) {
      throw new DomainError('CARD_INACTIVE', 'Card is not active');
    }
    const { amountCents } = params;
    if (!Number.isInteger(amountCents) || amountCents <= 0) {
      throw new DomainError(
        'INVALID_AMOUNT',
        'Purchase amount must be a positive integer (cents)',
      );
    }

    const category = params.category;
    const current = this.getBalance(category);
    if (current < amountCents) {
      throw new DomainError(
        'INSUFFICIENT_BALANCE',
        'Insufficient balance for category',
      );
    }

    const limits = company.getLimitsForCategory(category);
    const spentDay = this.sumApprovedForCategoryInUtcDay(
      category,
      params.occurredAt,
    );
    const spentMonth = this.sumApprovedForCategoryInUtcMonth(
      category,
      params.occurredAt,
    );

    if (spentDay + amountCents > limits.dailyLimitCents) {
      throw new DomainError(
        'DAILY_LIMIT_EXCEEDED',
        'Daily spending limit exceeded for category',
      );
    }
    if (spentMonth + amountCents > limits.monthlyLimitCents) {
      throw new DomainError(
        'MONTHLY_LIMIT_EXCEEDED',
        'Monthly spending limit exceeded for category',
      );
    }

    const nextBalance = current - amountCents;
    this.balanceByCategory.set(category, nextBalance);

    const tx = new Transaction(
      params.id,
      this.id,
      category,
      amountCents,
      TransactionStatus.APPROVED,
      params.occurredAt,
    );
    this.transactions.push(tx);
    return tx;
  }

  private sumApprovedForCategoryInUtcDay(
    category: BenefitCategory,
    ref: Date,
  ): number {
    const key = utcDayKey(ref);
    return this.transactions
      .filter(
        (t) =>
          t.status === TransactionStatus.APPROVED &&
          t.category === category &&
          utcDayKey(t.occurredAt) === key,
      )
      .reduce((sum, t) => sum + t.amountCents, 0);
  }

  private sumApprovedForCategoryInUtcMonth(
    category: BenefitCategory,
    ref: Date,
  ): number {
    const key = utcMonthKey(ref);
    return this.transactions
      .filter(
        (t) =>
          t.status === TransactionStatus.APPROVED &&
          t.category === category &&
          utcMonthKey(t.occurredAt) === key,
      )
      .reduce((sum, t) => sum + t.amountCents, 0);
  }
}
