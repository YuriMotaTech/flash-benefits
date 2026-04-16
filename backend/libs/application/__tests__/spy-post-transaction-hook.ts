import type { Transaction } from '@domain/index';
import type { PostTransactionHook } from '../ports/post-transaction-hook';

export class SpyPostTransactionHook implements PostTransactionHook {
  readonly notified: Transaction[] = [];

  async notify(transaction: Transaction): Promise<void> {
    this.notified.push(transaction);
  }
}
