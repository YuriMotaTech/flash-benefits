import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

@Schema({ _id: false, versionKey: false })
export class TransactionSubDoc {
  @Prop({ required: true })
  id!: string;

  @Prop({ required: true })
  category!: string;

  @Prop({ required: true })
  amountCents!: number;

  @Prop({ required: true })
  status!: string;

  @Prop({ required: true })
  occurredAt!: Date;
}

const TransactionSubSchema = SchemaFactory.createForClass(TransactionSubDoc);

@Schema({ collection: 'cards', versionKey: false })
export class CardDoc {
  @Prop({ type: String, required: true })
  _id!: string;

  @Prop({ required: true })
  companyId!: string;

  @Prop({ required: true })
  employeeId!: string;

  @Prop({ required: true })
  active!: boolean;

  @Prop({ type: Object, required: true })
  balances!: Record<string, number>;

  @Prop({ type: [TransactionSubSchema], default: [] })
  transactions!: TransactionSubDoc[];
}

export type CardDocument = HydratedDocument<CardDoc>;
export const CardSchema = SchemaFactory.createForClass(CardDoc);
