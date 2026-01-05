export interface SendEmailEventPayload {
  historyId: string;
  recipientEmail: string;
  template: string;
  context?: Record<string, any>;
  title: string;
  body: string;
  metadata?: Record<string, any>;
  retryInfo?: {
    isRequeued: boolean;
    requeueAttempt: number;
    requeuedAt: string;
  };
}