import { BenefitCategory } from './benefit-category';
import { Card } from './card';
import { Company } from './company';
import type { DomainErrorCode } from './domain-error';
import { DomainError } from './domain-error';
import { Transaction, TransactionStatus } from './transaction';

function expectThrowsCode(fn: () => void, code: DomainErrorCode): void {
  try {
    fn();
    throw new Error('expected DomainError');
  } catch (e) {
    expect(e).toBeInstanceOf(DomainError);
    expect((e as DomainError).code).toBe(code);
  }
}

const policyMeal = {
  dailyLimitCents: 5_000,
  monthlyLimitCents: 50_000,
};

function makeCompany(active: boolean): Company {
  return new Company('company-1', active, {
    [BenefitCategory.MEAL]: policyMeal,
  });
}

describe('Card.requestPurchase', () => {
  const baseDate = new Date('2026-01-15T12:00:00.000Z');

  it('approves purchase and deducts balance when within limits', () => {
    const company = makeCompany(true);
    const card = Card.create(
      'card-1',
      'company-1',
      'emp-1',
      true,
      { [BenefitCategory.MEAL]: 10_000 },
    );

    const tx = card.requestPurchase(company, {
      id: 'tx-1',
      category: BenefitCategory.MEAL,
      amountCents: 3_000,
      occurredAt: baseDate,
    });

    expect(tx.status).toBe(TransactionStatus.APPROVED);
    expect(card.getBalance(BenefitCategory.MEAL)).toBe(7_000);
  });

  it('throws when purchase exceeds category balance', () => {
    const company = makeCompany(true);
    const card = Card.create(
      'card-1',
      'company-1',
      'emp-1',
      true,
      { [BenefitCategory.MEAL]: 1_000 },
    );

    expectThrowsCode(
      () =>
        card.requestPurchase(company, {
          id: 'tx-1',
          category: BenefitCategory.MEAL,
          amountCents: 2_000,
          occurredAt: baseDate,
        }),
      'INSUFFICIENT_BALANCE',
    );
  });

  it('throws when company is inactive', () => {
    const company = makeCompany(false);
    const card = Card.create(
      'card-1',
      'company-1',
      'emp-1',
      true,
      { [BenefitCategory.MEAL]: 10_000 },
    );

    expectThrowsCode(
      () =>
        card.requestPurchase(company, {
          id: 'tx-1',
          category: BenefitCategory.MEAL,
          amountCents: 1_000,
          occurredAt: baseDate,
        }),
      'COMPANY_INACTIVE',
    );
  });

  it('throws when card is inactive', () => {
    const company = makeCompany(true);
    const card = Card.create(
      'card-1',
      'company-1',
      'emp-1',
      false,
      { [BenefitCategory.MEAL]: 10_000 },
    );

    expectThrowsCode(
      () =>
        card.requestPurchase(company, {
          id: 'tx-1',
          category: BenefitCategory.MEAL,
          amountCents: 1_000,
          occurredAt: baseDate,
        }),
      'CARD_INACTIVE',
    );
  });

  it('throws when daily policy limit would be exceeded', () => {
    const company = makeCompany(true);
    const card = Card.create(
      'card-1',
      'company-1',
      'emp-1',
      true,
      { [BenefitCategory.MEAL]: 20_000 },
    );

    card.requestPurchase(company, {
      id: 'tx-1',
      category: BenefitCategory.MEAL,
      amountCents: 3_000,
      occurredAt: baseDate,
    });

    expectThrowsCode(
      () =>
        card.requestPurchase(company, {
          id: 'tx-2',
          category: BenefitCategory.MEAL,
          amountCents: 3_000,
          occurredAt: baseDate,
        }),
      'DAILY_LIMIT_EXCEEDED',
    );
  });

  it('throws when monthly policy limit would be exceeded', () => {
    const company = new Company('company-1', true, {
      [BenefitCategory.MEAL]: {
        dailyLimitCents: 100_000,
        monthlyLimitCents: 50_000,
      },
    });
    const card = Card.create(
      'card-1',
      'company-1',
      'emp-1',
      true,
      { [BenefitCategory.MEAL]: 200_000 },
    );

    card.requestPurchase(company, {
      id: 'tx-1',
      category: BenefitCategory.MEAL,
      amountCents: 40_000,
      occurredAt: new Date('2026-01-10T10:00:00.000Z'),
    });

    expectThrowsCode(
      () =>
        card.requestPurchase(company, {
          id: 'tx-2',
          category: BenefitCategory.MEAL,
          amountCents: 15_000,
          occurredAt: new Date('2026-01-20T10:00:00.000Z'),
        }),
      'MONTHLY_LIMIT_EXCEEDED',
    );
  });
});

describe('Card.rehydrate', () => {
  it('restores balances and transaction history', () => {
    const at = new Date('2026-03-01T10:00:00.000Z');
    const tx = new Transaction(
      'tx-1',
      'card-1',
      BenefitCategory.MEAL,
      1_000,
      TransactionStatus.APPROVED,
      at,
    );
    const card = Card.rehydrate(
      'card-1',
      'company-1',
      'emp-1',
      true,
      { [BenefitCategory.MEAL]: 9_000 },
      [tx],
    );

    expect(card.getBalance(BenefitCategory.MEAL)).toBe(9_000);
    expect(card.getTransactions()).toHaveLength(1);
    expect(card.getTransactions()[0].id).toBe('tx-1');
  });
});
