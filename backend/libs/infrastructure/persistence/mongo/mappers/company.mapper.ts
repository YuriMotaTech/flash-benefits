import type { PolicyByCategory } from '@domain/index';
import { Company } from '@domain/index';
import type { CompanyDoc } from '../schemas/company.schema';

export function companyToDomain(doc: CompanyDoc): Company {
  return new Company(doc._id, doc.active, doc.policyByCategory as PolicyByCategory);
}

export function companyToPlain(company: Company): {
  _id: string;
  active: boolean;
  policyByCategory: PolicyByCategory;
} {
  return {
    _id: company.id,
    active: company.active,
    policyByCategory: company.getPolicySnapshot(),
  };
}
