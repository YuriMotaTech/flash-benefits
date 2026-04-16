import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

@Schema({ collection: 'employees', versionKey: false })
export class EmployeeDoc {
  @Prop({ type: String, required: true })
  _id!: string;

  @Prop({ required: true })
  companyId!: string;
}

export type EmployeeDocument = HydratedDocument<EmployeeDoc>;
export const EmployeeSchema = SchemaFactory.createForClass(EmployeeDoc);
