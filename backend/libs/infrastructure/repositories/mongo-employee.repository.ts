import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { Model } from 'mongoose';
import type { Employee } from '@domain/index';
import type { EmployeeRepository } from '@application/ports/employee-repository';
import { employeeToDomain, employeeToPlain } from '../persistence/mongo/mappers/employee.mapper';
import { EmployeeDoc } from '../persistence/mongo/schemas/employee.schema';

@Injectable()
export class MongoEmployeeRepository implements EmployeeRepository {
  constructor(
    @InjectModel(EmployeeDoc.name) private readonly model: Model<EmployeeDoc>,
  ) {}

  async save(employee: Employee): Promise<void> {
    const plain = employeeToPlain(employee);
    await this.model
      .findOneAndReplace({ _id: plain._id }, plain, {
        upsert: true,
        runValidators: true,
      })
      .exec();
  }

  async findById(id: string): Promise<Employee | null> {
    const doc = await this.model.findOne({ _id: id }).lean().exec();
    if (!doc) {
      return null;
    }
    return employeeToDomain(doc as EmployeeDoc);
  }
}
