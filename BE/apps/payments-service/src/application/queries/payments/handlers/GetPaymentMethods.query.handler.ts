import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { GetPaymentMethodsQuery } from '../GetPaymentMethods.query';
import { PaymentMethod } from '../../../../domain/entities';
import { IPaymentMethodRepository } from '../../../../domain/interfaces';

@QueryHandler(GetPaymentMethodsQuery)
export class GetPaymentMethodsHandler
  implements IQueryHandler<GetPaymentMethodsQuery>
{
  private readonly logger = new Logger(GetPaymentMethodsHandler.name);

  constructor(
    @Inject(IPaymentMethodRepository)
    private readonly paymentMethodRepo: IPaymentMethodRepository,
  ) {}

  async execute(query: GetPaymentMethodsQuery): Promise<PaymentMethod[]> {
    const { userId } = query;
    this.logger.log(`Getting payment methods for user: ${userId}`);

    return this.paymentMethodRepo.findActiveByUserId(userId);
  }
}
