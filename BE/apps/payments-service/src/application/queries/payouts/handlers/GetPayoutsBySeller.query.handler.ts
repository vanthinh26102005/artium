import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { GetPayoutsBySellerQuery } from '../GetPayoutsBySeller.query';
import { Payout } from '../../../../domain/entities';
import { IPayoutRepository } from '../../../../domain/interfaces';

@QueryHandler(GetPayoutsBySellerQuery)
export class GetPayoutsBySellerHandler
  implements IQueryHandler<GetPayoutsBySellerQuery>
{
  private readonly logger = new Logger(GetPayoutsBySellerHandler.name);

  constructor(
    @Inject(IPayoutRepository)
    private readonly payoutRepo: IPayoutRepository,
  ) {}

  async execute(query: GetPayoutsBySellerQuery): Promise<Payout[]> {
    const { sellerId } = query;
    this.logger.log(`Getting payouts for seller: ${sellerId}`);

    return this.payoutRepo.findBySellerId(sellerId);
  }
}
