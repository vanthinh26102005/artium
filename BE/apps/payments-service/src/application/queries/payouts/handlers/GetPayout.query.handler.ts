import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Inject, Logger, NotFoundException } from '@nestjs/common';
import { GetPayoutQuery } from '../GetPayout.query';
import { Payout } from '../../../../domain/entities';
import { IPayoutRepository } from '../../../../domain/interfaces';

@QueryHandler(GetPayoutQuery)
export class GetPayoutHandler implements IQueryHandler<GetPayoutQuery> {
  private readonly logger = new Logger(GetPayoutHandler.name);

  constructor(
    @Inject(IPayoutRepository)
    private readonly payoutRepo: IPayoutRepository,
  ) {}

  async execute(query: GetPayoutQuery): Promise<Payout> {
    const { payoutId } = query;
    this.logger.log(`Getting payout: ${payoutId}`);

    const payout = await this.payoutRepo.findById(payoutId);
    if (!payout) {
      throw new NotFoundException(`Payout with ID ${payoutId} not found`);
    }

    return payout;
  }
}
