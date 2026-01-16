import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { GetTransactionsByUserQuery } from '../GetTransactionsByUser.query';
import { PaymentTransaction } from '../../../../domain/entities';
import { IPaymentTransactionRepository } from '../../../../domain/interfaces';

@QueryHandler(GetTransactionsByUserQuery)
export class GetTransactionsByUserHandler implements IQueryHandler<GetTransactionsByUserQuery> {
  private readonly logger = new Logger(GetTransactionsByUserHandler.name);

  constructor(
    @Inject(IPaymentTransactionRepository)
    private readonly transactionRepo: IPaymentTransactionRepository,
  ) {}

  async execute(
    query: GetTransactionsByUserQuery,
  ): Promise<PaymentTransaction[]> {
    const { userId } = query;
    this.logger.log(`Getting transactions for user: ${userId}`);

    return this.transactionRepo.findByUserId(userId);
  }
}
