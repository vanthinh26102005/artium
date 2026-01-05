
export class DeleteMessageInput {
  messageId: string;
  userId: string; // Assuming a user can only delete their own messages
}
