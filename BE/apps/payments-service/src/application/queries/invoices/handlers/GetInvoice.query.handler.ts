import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import { RpcExceptionHelper } from '@app/common';
import { GetInvoiceQuery } from '../GetInvoice.query';
import { Invoice } from '../../../../domain/entities';
import { IInvoiceRepository } from '../../../../domain/interfaces';

@QueryHandler(GetInvoiceQuery)
export class GetInvoiceHandler implements IQueryHandler<GetInvoiceQuery> {
  private readonly logger = new Logger(GetInvoiceHandler.name);

  constructor(
    @Inject(IInvoiceRepository)
    private readonly invoiceRepo: IInvoiceRepository,
  ) {}

  async execute(query: GetInvoiceQuery): Promise<Invoice> {
    const { invoiceId } = query;
    this.logger.log(`Getting invoice: ${invoiceId}`);

    const invoice = await this.invoiceRepo.findById(invoiceId);
    if (!invoice) {
      throw RpcExceptionHelper.notFound(`Invoice with ID ${invoiceId} not found`);
    }

    return invoice;
  }
}
