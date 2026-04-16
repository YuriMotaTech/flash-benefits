import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import type { Model } from 'mongoose';
import type { Company } from '@domain/index';
import type { CompanyRepository } from '@application/ports/company-repository';
import { companyToDomain, companyToPlain } from '../persistence/mongo/mappers/company.mapper';
import { CompanyDoc } from '../persistence/mongo/schemas/company.schema';

@Injectable()
export class MongoCompanyRepository implements CompanyRepository {
  constructor(
    @InjectModel(CompanyDoc.name) private readonly model: Model<CompanyDoc>,
  ) {}

  async save(company: Company): Promise<void> {
    const plain = companyToPlain(company);
    await this.model
      .findOneAndReplace({ _id: plain._id }, plain, {
        upsert: true,
        runValidators: true,
      })
      .exec();
  }

  async findById(id: string): Promise<Company | null> {
    const doc = await this.model.findOne({ _id: id }).lean().exec();
    if (!doc) {
      return null;
    }
    return companyToDomain(doc as CompanyDoc);
  }
}
