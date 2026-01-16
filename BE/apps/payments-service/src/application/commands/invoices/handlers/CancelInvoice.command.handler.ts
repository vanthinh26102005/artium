import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import {
  Inject,
  Logger,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { CancelInvoiceCommand } from '../CancelInvoice.command';
import { Invoice } from '../../../../domain/entities';
import { IInvoiceRepository } from '../../../../domain/interfaces';
import { InvoiceStatus } from '@app/common';

@CommandHandler(CancelInvoiceCommand)
export class CancelInvoiceHandler implements ICommandHandler<CancelInvoiceCommand> {
  private readonly logger = new Logger(CancelInvoiceHandler.name);

  constructor(
    @Inject(IInvoiceRepository)
    private readonly invoiceRepo: IInvoiceRepository,
  ) {}

  async execute(command: CancelInvoiceCommand): Promise<Invoice> {
    const { invoiceId } = command;
    this.logger.log(`Cancelling invoice: ${invoiceId}`);

    const invoice = await this.invoiceRepo.findById(invoiceId);
    if (!invoice) {
      throw new NotFoundException(`Invoice with ID ${invoiceId} not found`);
    }

    if (invoice.status === InvoiceStatus.PAID) {
      throw new BadRequestException('Cannot cancel a paid invoice');
    }

    if (invoice.status === InvoiceStatus.CANCELLED) {
      throw new BadRequestException('Invoice is already cancelled');
    }

    const result = await this.invoiceRepo.cancelInvoice(invoiceId);
    this.logger.log(`Invoice cancelled successfully: ${invoiceId}`);

    return result!;
  }
}
