import { InternalServerErrorException, Logger } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { randomUUID } from 'crypto'; 

import {
  CreateNotificationHistoryInput,
  NotificationHistory,
  UpdateNotificationHistoryInput,
} from '../../domain';

import {
  CreateNotificationHistoryCommand,
  GetNotificationHistoryQuery,
  ListNotificationHistoriesQuery,
  UpdateNotificationHistoryCommand,
} from '../../application';

import { ListNotificationHistoriesOptionsInput } from '../../domain/dtos/notification-history-query.input';

@Resolver(() => NotificationHistory)
export class NotificationHistoryResolver {
  private readonly logger = new Logger(NotificationHistoryResolver.name);

  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  // ------------------ Queries ------------------

  /**
   * Retrieves a single notification history record by its ID.
   * @param id The ID of the notification history record to retrieve.
   * @returns The notification history record, or null if not found.
   */
  @Query(() => NotificationHistory, { name: 'notificationHistory' })
  async getNotificationHistory(@Args('id') id: string): Promise<NotificationHistory | null> {
    const reqId = randomUUID(); 
    const methodName = 'getNotificationHistory';
    const startTime = Date.now();

    this.logger.log(`[${methodName}] [ReqID: ${reqId}] - Bắt đầu xử lý.`, { id });

    try {
      const result = await this.queryBus.execute<GetNotificationHistoryQuery, NotificationHistory | null>(
        new GetNotificationHistoryQuery(id),
      );

      if (!result) {
        this.logger.warn(`[${methodName}] [ReqID: ${reqId}] - Không tìm thấy thực thể.`, { id });
        return null;
      }

      return result;
    } catch (err) {
      this.logger.error(
        `[${methodName}] [ReqID: ${reqId}] - Xử lý thất bại.`,
        { id, error: err.message, stack: err.stack },
      );
      throw new InternalServerErrorException(`Lỗi khi truy vấn lịch sử thông báo. (Request ID: ${reqId})`);
    } finally {
      const duration = Date.now() - startTime;
      this.logger.log(`[${methodName}] [ReqID: ${reqId}] - Hoàn tất xử lý.`, { duration: `${duration}ms` });
    }
  }

  /**
   * Retrieves a list of notification history records, with optional filtering and pagination.
   * @param options Options for filtering and pagination.
   * @returns A list of notification history records.
   */
  @Query(() => [NotificationHistory], { name: 'notificationHistories' })
  async listNotificationHistories(
    @Args('options', { type: () => ListNotificationHistoriesOptionsInput, nullable: true }) 
    options?: ListNotificationHistoriesOptionsInput,
  ): Promise<NotificationHistory[]> {
    const reqId = randomUUID();
    const methodName = 'listNotificationHistories';
    const startTime = Date.now();

    const logOptions = options ? { options } : {};
    this.logger.log(`[${methodName}] [ReqID: ${reqId}] - Bắt đầu xử lý.`, logOptions);

    try {
      const list = await this.queryBus.execute<ListNotificationHistoriesQuery, NotificationHistory[]>(
        new ListNotificationHistoriesQuery(options),
      );

      this.logger.log(`[${methodName}] [ReqID: ${reqId}] - Truy vấn thành công, trả về ${list.length} kết quả.`);
      return list;
    } catch (err) {
      this.logger.error(
        `[${methodName}] [ReqID: ${reqId}] - Xử lý thất bại.`,
        { ...logOptions, error: err.message, stack: err.stack },
      );
      throw new InternalServerErrorException(`Lỗi khi lấy danh sách lịch sử thông báo. (Request ID: ${reqId})`);
    } finally {
      const duration = Date.now() - startTime;
      this.logger.log(`[${methodName}] [ReqID: ${reqId}] - Hoàn tất xử lý.`, { duration: `${duration}ms` });
    }
  }

  // ------------------ Mutations ------------------

  /**
   * Creates a new notification history record.
   * @param input The data for the new notification history record.
   * @returns The newly created notification history record.
   */
  @Mutation(() => NotificationHistory, { name: 'createNotificationHistory' })
  async createNotificationHistory(
    @Args('input') input: CreateNotificationHistoryInput,
  ): Promise<NotificationHistory> {
    const reqId = randomUUID();
    const methodName = 'createNotificationHistory';
    const startTime = Date.now();

    this.logger.log(`[${methodName}] [ReqID: ${reqId}] - Bắt đầu xử lý.`, {
      triggerEvent: input.triggerEvent,
      channel: input.channel,
      userId: input.userId,
    });

    try {
      const created = await this.commandBus.execute<CreateNotificationHistoryCommand, NotificationHistory>(
        new CreateNotificationHistoryCommand(input),
      );

      this.logger.log(`[${methodName}] [ReqID: ${reqId}] - Tạo thành công thực thể mới.`, { id: created.id });
      return created;
    } catch (err) {
      this.logger.error(
        `[${methodName}] [ReqID: ${reqId}] - Xử lý thất bại.`,
        { input: JSON.stringify(input), error: err.message, stack: err.stack },
      );
      throw new InternalServerErrorException(`Lỗi khi tạo lịch sử thông báo. (Request ID: ${reqId})`);
    } finally {
      const duration = Date.now() - startTime;
      this.logger.log(`[${methodName}] [ReqID: ${reqId}] - Hoàn tất xử lý.`, { duration: `${duration}ms` });
    }
  }

  /**
   * Updates an existing notification history record.
   * @param id The ID of the notification history record to update.
   * @param input The data to update the notification history record with.
   * @returns The updated notification history record.
   */
  @Mutation(() => NotificationHistory, { name: 'updateNotificationHistory' })
  async updateNotificationHistory(
    @Args('id') id: string,
    @Args('input') input: UpdateNotificationHistoryInput,
  ): Promise<NotificationHistory | null> {
    const reqId = randomUUID();
    const methodName = 'updateNotificationHistory';
    const startTime = Date.now();

    this.logger.log(`[${methodName}] [ReqID: ${reqId}] - Bắt đầu xử lý.`, { id });

    try {
      const updated = await this.commandBus.execute<UpdateNotificationHistoryCommand, NotificationHistory | null>(
        new UpdateNotificationHistoryCommand(id, input),
      );

      if (!updated) {
        this.logger.warn(`[${methodName}] [ReqID: ${reqId}] - Không tìm thấy thực thể để cập nhật.`, { id });
        return null;
      }

      this.logger.log(`[${methodName}] [ReqID: ${reqId}] - Cập nhật thành công.`, { id });
      return updated;
    } catch (err) {
      this.logger.error(
        `[${methodName}] [ReqID: ${reqId}] - Xử lý thất bại.`,
        { id, input: JSON.stringify(input), error: err.message, stack: err.stack },
      );
      throw new InternalServerErrorException(`Lỗi khi cập nhật lịch sử thông báo. (Request ID: ${reqId})`);
    } finally {
      const duration = Date.now() - startTime;
      this.logger.log(`[${methodName}] [ReqID: ${reqId}] - Hoàn tất xử lý.`, { duration: `${duration}ms` });
    }
  }
}