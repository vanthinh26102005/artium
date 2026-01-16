import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import {
  Inject,
  Logger,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { MarkInvoiceAsPaidCommand } from '../MarkInvoiceAsPaid.command';
import { Invoice } from '../../../../domain/entities';
import { IInvoiceRepository } from '../../../../domain/interfaces';
import { InvoiceStatus } from '@app/common';

@CommandHandler(MarkInvoiceAsPaidCommand)
export class MarkInvoiceAsPaidHandler implements ICommandHandler<MarkInvoiceAsPaidCommand> {
  private readonly logger = new Logger(MarkInvoiceAsPaidHandler.name);

  constructor(
    @Inject(IInvoiceRepository)
    private readonly invoiceRepo: IInvoiceRepository,
  ) {}

  async execute(command: MarkInvoiceAsPaidCommand): Promise<Invoice> {
    const { invoiceId, paymentTransactionId } = command;
    this.logger.log(
      `Marking invoice ${invoiceId} as paid with transaction ${paymentTransactionId}`,
    );

    const invoice = await this.invoiceRepo.findById(invoiceId);
    if (!invoice) {
      throw new NotFoundException(`Invoice with ID ${invoiceId} not found`);
    }

    if (invoice.status === InvoiceStatus.PAID) {
      throw new BadRequestException('Invoice is already paid');
    }

    if (invoice.status === InvoiceStatus.CANCELLED) {
      throw new BadRequestException('Cannot mark cancelled invoice as paid');
    }

    const result = await this.invoiceRepo.markAsPaid(
      invoiceId,
      paymentTransactionId,
    );

    this.logger.log(`Invoice marked as paid successfully: ${invoiceId}`);

    return result!;
  }
}
