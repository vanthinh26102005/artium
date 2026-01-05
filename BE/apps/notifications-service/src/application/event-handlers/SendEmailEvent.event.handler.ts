import { Inject, Injectable, Logger } from '@nestjs/common';
import { INotificationHistoryRepository, NotificationStatus } from 'apps/notifications-service/src/domain';
import { MailerService } from '@nestjs-modules/mailer';
import { ITransactionService } from '@app/common';
import { join } from 'path';
import { RabbitSubscribe } from '@golevelup/nestjs-rabbitmq';
import { DeadLetterExchangeName, DeadLetterRoutingKey, ExchangeName, QueueName, RoutingKey } from 'libs/rabbitmq';
import { SendEmailEventPayload } from '../../domain/dtos/payload';

@Injectable()
export class SendEmailEventHandler {
  private readonly logger = new Logger(SendEmailEventHandler.name);

  constructor(
    private readonly mailerService: MailerService,
    @Inject(INotificationHistoryRepository)
    private readonly notificationHistoryRepo: INotificationHistoryRepository,
    @Inject(ITransactionService)
    private readonly transactionService: ITransactionService,
  ) {}

  @RabbitSubscribe({
    exchange: ExchangeName.NOTIFICATION_EVENTS,
    routingKey: RoutingKey.SEND_TRANSACTIONAL_EMAIL,
    queue: QueueName.NOTIFICATION_TRANSACTIONAL_EMAIL,
    queueOptions: {
      durable: true,
      arguments: {
        'x-dead-letter-exchange': DeadLetterExchangeName.NOTIFICATION_EVENTS_DLX,
        'x-dead-letter-routing-key': DeadLetterRoutingKey.SEND_TRANSACTIONAL_EMAIL_FAILED,
      },
    },
    errorHandler: (channel, msg, props) => {
      channel.nack(msg, false, false); 
    },
  })
  async handle(event: SendEmailEventPayload) {
    const { historyId, recipientEmail, template, context, title, metadata, retryInfo } = event;

    if (retryInfo?.isRequeued) {
      this.logger.log(
        `Đang xử lý email được gửi lại cho historyId=${historyId}. Lần thử lại từ processor: ${retryInfo.requeueAttempt}`,
      );
    } else {
      this.logger.log(`Đang xử lý email lần đầu cho historyId=${historyId}`);
    }

    const templatePath = join(process.cwd(), 'apps/notifications-service/src/templates', template);

    try {
      await this.mailerService.sendMail({
        to: recipientEmail,
        subject: title,
        template: templatePath,
        context,
      });
      this.logger.log(`Email sent successfully (historyId=${historyId})`);

      await this.transactionService.execute(async (manager) => {
        await this.notificationHistoryRepo.update(historyId, {
          status: NotificationStatus.SENT,
          sentAt: new Date(),
          metadata: {
            ...(metadata ?? {}),
            lastAttemptAt: new Date().toISOString(),
          },
        }, manager);
      });
    } catch (err) {
      this.logger.error(`Failed to send email (historyId=${historyId})`, err?.stack ?? err);

      const retryCount = await this.notificationHistoryRepo.incrementRetryCount(historyId);
      await this.transactionService.execute(async (manager) => {
        await this.notificationHistoryRepo.update(historyId, {
          status: NotificationStatus.FAILED,
          failureReason: err?.message ?? 'Unknown error',
          metadata: {
            ...(metadata ?? {}),
            retryCount,
            sendError: {
              message: err?.message,
              stack: typeof err?.stack === 'string' ? err.stack.substring(0, 2000) : undefined,
            },
          },
          sentAt: new Date(),
        }, manager);
      });

      throw err;
    }
  }
}