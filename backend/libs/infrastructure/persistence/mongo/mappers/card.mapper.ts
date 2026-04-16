import { BenefitCategory } from '@domain/index';
import type { InitialBalances } from '@domain/index';
import { Card } from '@domain/index';
import { Transaction, TransactionStatus } from '@domain/index';
import type { CardDoc } from '../schemas/card.schema';

export function cardToDomain(doc: CardDoc): Card {
  const txs = (doc.transactions ?? []).map(
    (t) =>
      new Transaction(
        t.id,
        doc._id,
        t.category as BenefitCategory,
        t.amountCents,
        t.status as TransactionStatus,
        t.occurredAt instanceof Date ? t.occurredAt : new Date(t.occurredAt),
      ),
  );

  const balances: InitialBalances = {};
  for (const [k, v] of Object.entries(doc.balances ?? {})) {
    balances[k as BenefitCategory] = v;
  }

  return Card.rehydrate(
    doc._id,
    doc.companyId,
    doc.employeeId,
    doc.active,
    balances,
    txs,
  );
}

export function cardToPlain(card: Card): {
  _id: string;
  companyId: string;
  employeeId: string;
  active: boolean;
  balances: Record<string, number>;
  transactions: Array<{
    id: string;
    category: string;
    amountCents: number;
    status: string;
    occurredAt: Date;
  }>;
} {
  const balances: Record<string, number> = {};
  for (const c of Object.values(BenefitCategory)) {
    const n = card.getBalance(c);
    if (n > 0) {
      balances[c] = n;
    }
  }

  return {
    _id: card.id,
    companyId: card.companyId,
    employeeId: card.employeeId,
    active: card.active,
    balances,
    transactions: card.getTransactions().map((t) => ({
      id: t.id,
      category: t.category,
      amountCents: t.amountCents,
      status: t.status,
      occurredAt: t.occurredAt,
    })),
  };
}
