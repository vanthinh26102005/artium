
export class GetMessagesInConversationInput {
  conversationId: string;
  userId: string; // To ensure the user is part of the conversation
  limit?: number;
  offset?: number;
}
