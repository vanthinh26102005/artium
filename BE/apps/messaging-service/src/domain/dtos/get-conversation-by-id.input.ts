
export class GetConversationByIdInput {
  conversationId: string;
  userId: string; // To ensure the user has access to the conversation
}
