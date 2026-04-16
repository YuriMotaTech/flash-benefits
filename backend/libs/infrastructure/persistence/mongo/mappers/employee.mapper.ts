import { Employee } from '@domain/index';
import type { EmployeeDoc } from '../schemas/employee.schema';

export function employeeToDomain(doc: EmployeeDoc): Employee {
  return new Employee(doc._id, doc.companyId);
}

export function employeeToPlain(employee: Employee): {
  _id: string;
  companyId: string;
} {
  return {
    _id: employee.id,
    companyId: employee.companyId,
  };
}
