import type { Card } from '@domain/index';
import type { Company } from '@domain/index';
import type { Employee } from '@domain/index';
import type { CardRepository } from '../ports/card-repository';
import type { CompanyRepository } from '../ports/company-repository';
import type { EmployeeRepository } from '../ports/employee-repository';

export class InMemoryCompanyRepository implements CompanyRepository {
  private readonly byId = new Map<string, Company>();

  async save(company: Company): Promise<void> {
    this.byId.set(company.id, company);
  }

  async findById(id: string): Promise<Company | null> {
    return this.byId.get(id) ?? null;
  }
}

export class InMemoryEmployeeRepository implements EmployeeRepository {
  private readonly byId = new Map<string, Employee>();

  async save(employee: Employee): Promise<void> {
    this.byId.set(employee.id, employee);
  }

  async findById(id: string): Promise<Employee | null> {
    return this.byId.get(id) ?? null;
  }
}

export class InMemoryCardRepository implements CardRepository {
  private readonly byId = new Map<string, Card>();

  async save(card: Card): Promise<void> {
    this.byId.set(card.id, card);
  }

  async findById(id: string): Promise<Card | null> {
    return this.byId.get(id) ?? null;
  }
}
