import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Inject, Logger } from '@nestjs/common';
import {
  InvoiceStatus,
  NotificationTriggerEvent,
  RpcExceptionHelper,
  ITransactionService,
} from '@app/common';
import { OutboxService } from '@app/outbox';
import { ExchangeName, RoutingKey } from '@app/rabbitmq';
import { IInvoiceRepository } from '../../../../domain/interfaces';
import { SendInvoiceToBuyerCommand } from '../SendInvoiceToBuyer.command';

const trimOrUndefined = (value?: string): string | undefined => {
  const trimmed = value?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : undefined;
};

const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\"/g, '&quot;')
    .replace(/'/g, '&#39;');

const normalizeBaseUrl = (value: string): string => value.replace(/\/$/, '');

const buildInvoiceUrl = (
  invoiceNumber?: string,
  overrideUrl?: string,
): string | undefined => {
  const override = trimOrUndefined(overrideUrl);
  if (override) return override;
  if (!invoiceNumber) return undefined;
  const baseUrl = normalizeBaseUrl(
    process.env.CLIENT_URL || 'http://localhost:3000',
  );
  return `${baseUrl}/artist/invoices/checkout/${invoiceNumber}?buyer=true`;
};

@CommandHandler(SendInvoiceToBuyerCommand)
export class SendInvoiceToBuyerHandler
  implements ICommandHandler<SendInvoiceToBuyerCommand>
{
  private readonly logger = new Logger(SendInvoiceToBuyerHandler.name);

  constructor(
    @Inject(IInvoiceRepository)
    private readonly invoiceRepo: IInvoiceRepository,
    @Inject(ITransactionService)
    private readonly transactionService: ITransactionService,
    private readonly outboxService: OutboxService,
  ) {}

  async execute(command: SendInvoiceToBuyerCommand): Promise<{ success: true }> {
    const {
      invoiceId,
      invoiceNumber,
      recipientEmail,
      recipientName,
      message,
      invoiceUrl,
      senderId,
    } = command.data;

    if (!invoiceId && !invoiceNumber) {
      throw RpcExceptionHelper.badRequest(
        'invoiceId or invoiceNumber is required',
      );
    }

    const invoice = invoiceId
      ? await this.invoiceRepo.findById(invoiceId)
      : await this.invoiceRepo.findByInvoiceNumber(invoiceNumber as string);

    if (!invoice) {
      throw RpcExceptionHelper.notFound('Invoice not found');
    }

    if (senderId && invoice.sellerId !== senderId) {
      throw RpcExceptionHelper.forbidden(
        'You are not allowed to send this invoice',
      );
    }

    if (invoice.status === InvoiceStatus.CANCELLED) {
      throw RpcExceptionHelper.badRequest('Cannot send a cancelled invoice');
    }

    const resolvedEmail =
      trimOrUndefined(recipientEmail) ||
      trimOrUndefined(invoice.customerEmail || undefined);
    if (!resolvedEmail) {
      throw RpcExceptionHelper.badRequest('recipientEmail is required');
    }

    const resolvedInvoiceNumber =
      trimOrUndefined(invoice.invoiceNumber || undefined) ||
      trimOrUndefined(invoiceNumber || undefined) ||
      invoice.id;

    const resolvedInvoiceUrl = buildInvoiceUrl(
      resolvedInvoiceNumber,
      invoiceUrl,
    );
    const safeLink = resolvedInvoiceUrl
      ? escapeHtml(resolvedInvoiceUrl)
      : undefined;
    const safeMessage = trimOrUndefined(message)
      ? escapeHtml(message as string).replace(/\r?\n/g, '<br/>')
      : undefined;
    const firstName = trimOrUndefined(recipientName)?.split(' ')[0];

    const title = resolvedInvoiceNumber
      ? `Invoice ${resolvedInvoiceNumber}`
      : 'Invoice from Artium';

    const bodyParts = [
      resolvedInvoiceNumber
        ? `You have received invoice #${resolvedInvoiceNumber} from Artium.`
        : 'You have received an invoice from Artium.',
      safeLink ? `View invoice: <a href="${safeLink}">View invoice</a>` : '',
      safeMessage ? `Message from seller:<br/>${safeMessage}` : '',
    ].filter((part) => part && part.length > 0);

    const bodyMessage = bodyParts.join('<br/><br/>');

    await this.transactionService.execute(async (manager) => {
      if (resolvedEmail !== invoice.customerEmail) {
        await this.invoiceRepo.update(
          invoice.id,
          { customerEmail: resolvedEmail },
          manager,
        );
      }

      if (invoice.status !== InvoiceStatus.PAID) {
        await this.invoiceRepo.update(
          invoice.id,
          {
            status: InvoiceStatus.SENT,
            sentAt: new Date(),
          },
          manager,
        );
      }

      await this.outboxService.createOutboxMessage(
        {
          aggregateType: 'invoice',
          aggregateId: invoice.id,
          eventType: RoutingKey.SEND_TRANSACTIONAL_EMAIL,
          payload: {
            recipientEmail: resolvedEmail,
            title,
            subject: title,
            template: 'generic',
            context: {
              ...(firstName ? { firstName } : {}),
              message: bodyMessage,
            },
            body: bodyMessage,
            metadata: {
              invoiceId: invoice.id,
              invoiceNumber: resolvedInvoiceNumber,
              ...(resolvedInvoiceUrl ? { invoiceUrl: resolvedInvoiceUrl } : {}),
              ...(senderId ? { senderId } : {}),
            },
            triggerEvent: NotificationTriggerEvent.INVOICE_CREATED,
            userId: invoice.collectorId || undefined,
          },
          exchange: ExchangeName.NOTIFICATION_EVENTS,
          routingKey: RoutingKey.SEND_TRANSACTIONAL_EMAIL,
        },
        manager,
      );
    });

    this.logger.log(
      `Queued invoice email: invoiceId=${invoice.id}, email=${resolvedEmail}`,
    );

    return { success: true };
  }
}
