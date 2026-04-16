import type { BenefitCategory } from './benefit-category';

/** Spending caps per category (cents, integer). */
export interface CategoryLimits {
  dailyLimitCents: number;
  monthlyLimitCents: number;
}

export type PolicyByCategory = Partial<
  Record<BenefitCategory, CategoryLimits>
>;
