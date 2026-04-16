import type { Transaction } from '@domain/index';

export interface PostTransactionHook {
  notify(transaction: Transaction): Promise<void>;
}
