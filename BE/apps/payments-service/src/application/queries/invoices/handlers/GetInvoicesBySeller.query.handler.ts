import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { GetInvoicesBySellerQuery } from '../GetInvoicesBySeller.query';
import { Invoice } from '../../../../domain/entities';
import { IInvoiceRepository } from '../../../../domain/interfaces';

@QueryHandler(GetInvoicesBySellerQuery)
export class GetInvoicesBySellerHandler
  implements IQueryHandler<GetInvoicesBySellerQuery>
{
  private readonly logger = new Logger(GetInvoicesBySellerHandler.name);

  constructor(
    @Inject(IInvoiceRepository)
    private readonly invoiceRepo: IInvoiceRepository,
  ) {}

  async execute(query: GetInvoicesBySellerQuery): Promise<Invoice[]> {
    const { sellerId } = query;
    this.logger.log(`Getting invoices for seller: ${sellerId}`);

    return this.invoiceRepo.findBySellerId(sellerId);
  }
}
