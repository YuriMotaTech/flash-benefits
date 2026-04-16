import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import Redis from 'ioredis';
import { CardBalanceCache } from './cache/card-balance.cache';
import {
  CARD_REPOSITORY,
  COMPANY_REPOSITORY,
  EMPLOYEE_REPOSITORY,
  POST_TRANSACTION_HOOK,
  REDIS_CLIENT,
} from './injection-tokens';
import { NoopPostTransactionHook } from './noop-post-transaction.hook';
import { CardDoc, CardSchema } from './persistence/mongo/schemas/card.schema';
import { CompanyDoc, CompanySchema } from './persistence/mongo/schemas/company.schema';
import { EmployeeDoc, EmployeeSchema } from './persistence/mongo/schemas/employee.schema';
import { MongoCardRepository } from './repositories/mongo-card.repository';
import { MongoCompanyRepository } from './repositories/mongo-company.repository';
import { MongoEmployeeRepository } from './repositories/mongo-employee.repository';
import { RedisConnectionCleanup } from './redis-connection.cleanup';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env'],
    }),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (config: ConfigService) => ({
        uri: config.getOrThrow<string>('MONGO_URI'),
      }),
      inject: [ConfigService],
    }),
    MongooseModule.forFeature([
      { name: CompanyDoc.name, schema: CompanySchema },
      { name: EmployeeDoc.name, schema: EmployeeSchema },
      { name: CardDoc.name, schema: CardSchema },
    ]),
  ],
  providers: [
    {
      provide: REDIS_CLIENT,
      useFactory: (config: ConfigService) =>
        new Redis(config.getOrThrow<string>('REDIS_URL')),
      inject: [ConfigService],
    },
    RedisConnectionCleanup,
    CardBalanceCache,
    MongoCompanyRepository,
    MongoEmployeeRepository,
    MongoCardRepository,
    NoopPostTransactionHook,
    { provide: COMPANY_REPOSITORY, useExisting: MongoCompanyRepository },
    { provide: EMPLOYEE_REPOSITORY, useExisting: MongoEmployeeRepository },
    { provide: CARD_REPOSITORY, useExisting: MongoCardRepository },
    { provide: POST_TRANSACTION_HOOK, useExisting: NoopPostTransactionHook },
  ],
  exports: [
    MongooseModule,
    CardBalanceCache,
    COMPANY_REPOSITORY,
    EMPLOYEE_REPOSITORY,
    CARD_REPOSITORY,
    POST_TRANSACTION_HOOK,
    REDIS_CLIENT,
  ],
})
export class InfrastructureModule {}
