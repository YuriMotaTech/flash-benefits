import { Company, type PolicyByCategory } from '@domain/index';
import type { CompanyRepository } from '../ports/company-repository';

export type CreateCompanyInput = {
  id: string;
  active: boolean;
  policyByCategory: PolicyByCategory;
};

export class CreateCompanyUseCase {
  constructor(private readonly companies: CompanyRepository) {}

  async execute(input: CreateCompanyInput): Promise<void> {
    const company = new Company(
      input.id,
      input.active,
      input.policyByCategory,
    );
    await this.companies.save(company);
  }
}
