import { Injectable } from '@nestjs/common';
import type { Transaction } from '@domain/index';
import type { PostTransactionHook } from '@application/ports/post-transaction-hook';

@Injectable()
export class NoopPostTransactionHook implements PostTransactionHook {
  async notify(_transaction: Transaction): Promise<void> {
    return Promise.resolve();
  }
}
