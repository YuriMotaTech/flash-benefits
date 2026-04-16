export type DomainErrorCode =
  | 'COMPANY_MISMATCH'
  | 'COMPANY_INACTIVE'
  | 'CARD_INACTIVE'
  | 'INSUFFICIENT_BALANCE'
  | 'DAILY_LIMIT_EXCEEDED'
  | 'MONTHLY_LIMIT_EXCEEDED'
  | 'INVALID_AMOUNT'
  | 'MISSING_POLICY';

export class DomainError extends Error {
  constructor(
    public readonly code: DomainErrorCode,
    message: string,
  ) {
    super(message);
    this.name = 'DomainError';
    Object.setPrototypeOf(this, new.target.prototype);
  }
}
