import { Card, Employee } from '@domain/index';
import type { InitialBalances } from '@domain/index';
import type { CardRepository } from '../ports/card-repository';
import type { CompanyRepository } from '../ports/company-repository';
import type { EmployeeRepository } from '../ports/employee-repository';
import { NotFoundError } from '../application-error';

export type RegisterEmployeeAndIssueCardInput = {
  employeeId: string;
  companyId: string;
  cardId: string;
  cardActive: boolean;
  initialBalances: InitialBalances;
};

export class RegisterEmployeeAndIssueCardUseCase {
  constructor(
    private readonly companies: CompanyRepository,
    private readonly employees: EmployeeRepository,
    private readonly cards: CardRepository,
  ) {}

  async execute(input: RegisterEmployeeAndIssueCardInput): Promise<void> {
    const company = await this.companies.findById(input.companyId);
    if (!company) {
      throw new NotFoundError('Company', input.companyId);
    }

    const employee = new Employee(input.employeeId, input.companyId);
    const card = Card.create(
      input.cardId,
      input.companyId,
      input.employeeId,
      input.cardActive,
      input.initialBalances,
    );

    await this.employees.save(employee);
    await this.cards.save(card);
  }
}
