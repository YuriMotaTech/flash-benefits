import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

@Schema({ collection: 'companies', versionKey: false })
export class CompanyDoc {
  @Prop({ type: String, required: true })
  _id!: string;

  @Prop({ required: true })
  active!: boolean;

  @Prop({ type: Object, required: true })
  policyByCategory!: Record<
    string,
    { dailyLimitCents: number; monthlyLimitCents: number }
  >;
}

export type CompanyDocument = HydratedDocument<CompanyDoc>;
export const CompanySchema = SchemaFactory.createForClass(CompanyDoc);
