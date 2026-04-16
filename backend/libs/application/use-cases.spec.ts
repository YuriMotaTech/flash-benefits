import { BenefitCategory } from '@domain/index';
import { Company } from '@domain/index';
import { DomainError } from '@domain/index';
import { NotFoundError } from './application-error';
import {
  InMemoryCardRepository,
  InMemoryCompanyRepository,
  InMemoryEmployeeRepository,
} from './__tests__/memory-repositories';
import { SpyPostTransactionHook } from './__tests__/spy-post-transaction-hook';
import { CreateCompanyUseCase } from './use-cases/create-company.use-case';
import { GetCardBalanceUseCase } from './use-cases/get-card-balance.use-case';
import { ProcessPurchaseUseCase } from './use-cases/process-purchase.use-case';
import { RegisterEmployeeAndIssueCardUseCase } from './use-cases/register-employee-and-issue-card.use-case';

const mealPolicy = {
  dailyLimitCents: 50_000,
  monthlyLimitCents: 500_000,
};

describe('application use cases', () => {
  let companies: InMemoryCompanyRepository;
  let employees: InMemoryEmployeeRepository;
  let cards: InMemoryCardRepository;

  beforeEach(() => {
    companies = new InMemoryCompanyRepository();
    employees = new InMemoryEmployeeRepository();
    cards = new InMemoryCardRepository();
  });

  it('CreateCompany persists and can be read back', async () => {
    const uc = new CreateCompanyUseCase(companies);
    await uc.execute({
      id: 'c1',
      active: true,
      policyByCategory: { [BenefitCategory.MEAL]: mealPolicy },
    });

    const found = await companies.findById('c1');
    expect(found).toBeInstanceOf(Company);
    expect(found?.id).toBe('c1');
  });

  it('RegisterEmployeeAndIssueCard requires company to exist', async () => {
    const uc = new RegisterEmployeeAndIssueCardUseCase(
      companies,
      employees,
      cards,
    );

    await expect(
      uc.execute({
        employeeId: 'e1',
        companyId: 'missing',
        cardId: 'card-1',
        cardActive: true,
        initialBalances: { [BenefitCategory.MEAL]: 10_000 },
      }),
    ).rejects.toBeInstanceOf(NotFoundError);
  });

  it('GetCardBalance returns expected balances after registration', async () => {
    await new CreateCompanyUseCase(companies).execute({
      id: 'c1',
      active: true,
      policyByCategory: { [BenefitCategory.MEAL]: mealPolicy },
    });

    await new RegisterEmployeeAndIssueCardUseCase(
      companies,
      employees,
      cards,
    ).execute({
      employeeId: 'e1',
      companyId: 'c1',
      cardId: 'card-1',
      cardActive: true,
      initialBalances: { [BenefitCategory.MEAL]: 12_000 },
    });

    const getBalance = new GetCardBalanceUseCase(cards);
    const single = await getBalance.execute({
      cardId: 'card-1',
      category: BenefitCategory.MEAL,
    });
    expect(single.scope).toBe('single');
    if (single.scope === 'single') {
      expect(single.cents).toBe(12_000);
    }

    const all = await getBalance.execute({ cardId: 'card-1' });
    expect(all.scope).toBe('all');
    if (all.scope === 'all') {
      expect(all.balances[BenefitCategory.MEAL]).toBe(12_000);
      expect(all.balances[BenefitCategory.MOBILITY]).toBe(0);
    }
  });

  it('ProcessPurchase saves card, notifies once, and updates balance', async () => {
    await new CreateCompanyUseCase(companies).execute({
      id: 'c1',
      active: true,
      policyByCategory: { [BenefitCategory.MEAL]: mealPolicy },
    });

    await new RegisterEmployeeAndIssueCardUseCase(
      companies,
      employees,
      cards,
    ).execute({
      employeeId: 'e1',
      companyId: 'c1',
      cardId: 'card-1',
      cardActive: true,
      initialBalances: { [BenefitCategory.MEAL]: 10_000 },
    });

    const spy = new SpyPostTransactionHook();
    const uc = new ProcessPurchaseUseCase(companies, cards, spy);

    const at = new Date('2026-02-01T12:00:00.000Z');
    const tx = await uc.execute({
      cardId: 'card-1',
      transactionId: 'tx-1',
      category: BenefitCategory.MEAL,
      amountCents: 3_000,
      occurredAt: at,
    });

    expect(tx.id).toBe('tx-1');
    expect(spy.notified).toHaveLength(1);
    expect(spy.notified[0]).toBe(tx);

    const card = await cards.findById('card-1');
    expect(card?.getBalance(BenefitCategory.MEAL)).toBe(7_000);
  });

  it('ProcessPurchase does not notify when domain validation fails', async () => {
    await new CreateCompanyUseCase(companies).execute({
      id: 'c1',
      active: true,
      policyByCategory: { [BenefitCategory.MEAL]: mealPolicy },
    });

    await new RegisterEmployeeAndIssueCardUseCase(
      companies,
      employees,
      cards,
    ).execute({
      employeeId: 'e1',
      companyId: 'c1',
      cardId: 'card-1',
      cardActive: true,
      initialBalances: { [BenefitCategory.MEAL]: 1_000 },
    });

    const spy = new SpyPostTransactionHook();
    const uc = new ProcessPurchaseUseCase(companies, cards, spy);

    await expect(
      uc.execute({
        cardId: 'card-1',
        transactionId: 'tx-1',
        category: BenefitCategory.MEAL,
        amountCents: 5_000,
        occurredAt: new Date('2026-02-01T12:00:00.000Z'),
      }),
    ).rejects.toBeInstanceOf(DomainError);

    expect(spy.notified).toHaveLength(0);
  });
});
