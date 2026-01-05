import { FindManyOptions, IRepository } from "@app/common";
import { EntityManager } from "typeorm";
import {
  CreateNotificationHistoryInput,
  NotificationHistory,
  NotificationStatus,
  NotificationTriggerEvent,
  UpdateNotificationHistoryInput,
} from "../../domain";

export const INotificationHistoryRepository = Symbol("INotificationHistoryRepository");

export interface INotificationHistoryRepository extends IRepository<NotificationHistory, string> {
  // --- Ghi (Write) đặc thù ---

  /**
   * Tạo record history với kiểu input chuyên biệt.
   */
  create(
    data: CreateNotificationHistoryInput,
    transactionManager?: EntityManager,
  ): Promise<NotificationHistory>;

  /**
   * Cập nhật record history theo id với kiểu input chuyên biệt.
   */
  update(
    id: string,
    data: UpdateNotificationHistoryInput,
    transactionManager?: EntityManager,
  ): Promise<NotificationHistory | null>;

  // --- Các thao tác trạng thái thuận tiện ---

  /**
   * Đánh dấu history là SENT, có thể lưu providerMessageId / providerMeta vào metadata.
   */
  markAsSent(
    historyId: string,
    options?: { providerId?: string; providerResponse?: Record<string, any> },
    transactionManager?: EntityManager,
  ): Promise<void>;

  /**
   * Đánh dấu history là FAILED và lưu failureReason, đồng thời cập nhật metadata nếu cần.
   */
  markAsFailed(
    historyId: string,
    failureReason: string,
    options?: { retryable?: boolean; meta?: Record<string, any> },
    transactionManager?: EntityManager,
  ): Promise<void>;

  /**
   * Tăng counter thử lại (retry counter) và trả về giá trị mới của counter.
   */
  incrementRetryCount(
    historyId: string,
    transactionManager?: EntityManager,
  ): Promise<number>;

  // --- Đọc (Read) đặc thù ---

  /**
   * Tìm tất cả history của một user (có thể dùng paging thông qua skip/take trong FindManyOptions).
   */
  findByUserId(
    userId: string,
    options?: FindManyOptions<NotificationHistory>,
    transactionManager?: EntityManager,
  ): Promise<NotificationHistory[]>;

  /**
   * Tìm các history ở trạng thái PENDING (hoặc trạng thái chỉ định) theo triggerEvent.
   * Thường dùng cho worker/cron để lấy các email/chức năng cần gửi.
   */
  findPendingByTriggerEvent(
    triggerEvent: NotificationTriggerEvent | string,
    options?: { limit?: number; olderThan?: Date },
    transactionManager?: EntityManager,
  ): Promise<NotificationHistory[]>;

  /**
   * Tìm và khoá record bằng FOR UPDATE (nếu transactionManager được cung cấp) để đảm bảo atomic khi xử lý.
   */
  findByIdForUpdate(id: string, transactionManager: EntityManager): Promise<NotificationHistory | null>;

  /**
   * Tìm một bản ghi theo triggerEvent + metadata đặc thù (ví dụ: tránh gửi duplicate bằng externalId).
   */
  findOneByTriggerAndMetadata(
    triggerEvent: NotificationTriggerEvent | string,
    metadataMatch: Record<string, any>,
    transactionManager?: EntityManager,
  ): Promise<NotificationHistory | null>;

  // --- Bulk operations chuyên biệt ---

  /**
   * Cleanup/soft-delete các history cũ theo điều kiện (ví dụ olderThan và status list).
   * Trả về số record đã cập nhật/xóa.
   */
  cleanupOld(
    options: { olderThan: Date; statuses?: NotificationStatus[] },
    transactionManager?: EntityManager,
  ): Promise<number>;
}
