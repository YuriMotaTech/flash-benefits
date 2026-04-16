import type { BenefitCategory } from './benefit-category';
import { DomainError } from './domain-error';
import type { CategoryLimits, PolicyByCategory } from './company-policy';

export class Company {
  constructor(
    public readonly id: string,
    public active: boolean,
    private readonly policyByCategory: PolicyByCategory,
  ) {}

  getLimitsForCategory(category: BenefitCategory): CategoryLimits {
    const limits = this.policyByCategory[category];
    if (!limits) {
      throw new DomainError(
        'MISSING_POLICY',
        `No policy defined for category ${category}`,
      );
    }
    return limits;
  }

  /** Snapshot for persistence (e.g. Mongo document). */
  getPolicySnapshot(): PolicyByCategory {
    return { ...this.policyByCategory };
  }
}
