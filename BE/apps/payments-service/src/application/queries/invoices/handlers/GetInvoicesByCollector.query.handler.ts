import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { GetInvoicesByCollectorQuery } from '../GetInvoicesByCollector.query';
import { Invoice } from '../../../../domain/entities';
import { IInvoiceRepository } from '../../../../domain/interfaces';

@QueryHandler(GetInvoicesByCollectorQuery)
export class GetInvoicesByCollectorHandler
  implements IQueryHandler<GetInvoicesByCollectorQuery>
{
  private readonly logger = new Logger(GetInvoicesByCollectorHandler.name);

  constructor(
    @Inject(IInvoiceRepository)
    private readonly invoiceRepo: IInvoiceRepository,
  ) {}

  async execute(query: GetInvoicesByCollectorQuery): Promise<Invoice[]> {
    const { collectorId } = query;
    this.logger.log(`Getting invoices for collector: ${collectorId}`);

    return this.invoiceRepo.findByCollectorId(collectorId);
  }
}
