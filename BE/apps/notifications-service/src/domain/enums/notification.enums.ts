/**
 * Định nghĩa các kênh gửi thông báo để biết thông báo được gửi qua đâu.
 */
export enum NotificationChannel {
  EMAIL = 'EMAIL',
  PUSH = 'PUSH', // Mobile push notification
  SMS = 'SMS',
  IN_APP = 'IN_APP', // Thông báo trong ứng dụng (ví dụ: biểu tượng chuông)
  WEBHOOK = 'WEBHOOK', // Gửi đến hệ thống bên thứ ba
}

/**
 * Các loại sự kiện nghiệp vụ (Business Events).
 */
export enum NotificationTriggerEvent {
  // Identity Service
  USER_REGISTERED_WELCOME = 'USER_REGISTERED_WELCOME',
  PASSWORD_RESET_REQUESTED = 'PASSWORD_RESET_REQUESTED',

  // Seller Profile Service
  SELLER_PROFILE_APPROVED = 'SELLER_PROFILE_APPROVED',

  // Orders & Checkout Service
  ORDER_CREATED_CONFIRMATION = 'ORDER_CREATED_CONFIRMATION',
  ORDER_PAID_SUCCESS = 'ORDER_PAID_SUCCESS',
  ORDER_SHIPPED_UPDATE = 'ORDER_SHIPPED_UPDATE',

  // Invoicing Service
  INVOICE_CREATED = 'INVOICE_CREATED',

  // Events & RSVP Service
  EVENT_REMINDER_24H = 'EVENT_REMINDER_24H',
  RSVP_CONFIRMED = 'RSVP_CONFIRMED',

  // Messaging Service
  NEW_MESSAGE_RECEIVED = 'NEW_MESSAGE_RECEIVED',

  // Marketing & CRM Service
  MARKETING_CAMPAIGN_EMAIL = 'MARKETING_CAMPAIGN_EMAIL',

  // Another general cases
  GENERIC_ALERT = 'GENERIC_ALERT', 
}

export enum NotificationStatus {
  PENDING = 'PENDING',    // Đang chờ trong hàng đợi để gửi
  SENT = 'SENT',          // Đã gửi thành công từ service
  DELIVERED = 'DELIVERED',  // Nhà cung cấp (ví dụ: SendGrid, FCM) xác nhận đã giao
  READ = 'READ',          // Người dùng đã đọc (chủ yếu cho IN_APP và EMAIL có tracking pixel)
  FAILED = 'FAILED',        // Gửi thất bại
}