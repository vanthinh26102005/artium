import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { PostMessageCommand } from '../../application/commands/PostMessage.command';
import { UpdateMessageCommand } from '../../application/commands/UpdateMessage.command';
import { DeleteMessageCommand } from '../../application/commands/DeleteMessage.command';
import { MarkMessageAsReadCommand } from '../../application/commands/MarkMessageAsRead.command';
import { CreateConversationCommand } from '../../application/commands/CreateConversation.command';
import { GetConversationsForUserQuery } from '../../application/queries/GetConversationsForUser.query';
import { GetConversationByIdQuery } from '../../application/queries/GetConversationById.query';
import { GetMessageByIdQuery } from '../../application/queries/GetMessageById.query';
import { GetMessagesInConversationQuery } from '../../application/queries/GetMessagesInConversation.query';

@Controller()
export class MessagingMicroserviceController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @MessagePattern({ cmd: 'get_conversations_for_user' })
  async getConversationsForUser(@Payload() data: { userId: string }) {
    return this.queryBus.execute(new GetConversationsForUserQuery(data.userId));
  }

  @MessagePattern({ cmd: 'get_conversation_by_id' })
  async getConversationById(
    @Payload() data: { conversationId: string; userId: string },
  ) {
    return this.queryBus.execute(
      new GetConversationByIdQuery(data.conversationId, data.userId),
    );
  }

  @MessagePattern({ cmd: 'create_conversation' })
  async createConversation(
    @Payload() data: { participantIds: string[]; title?: string },
  ) {
    const creatorId = data.participantIds[0];
    const memberIds = data.participantIds.slice(1);
    return this.commandBus.execute(
      new CreateConversationCommand(creatorId, memberIds),
    );
  }

  @MessagePattern({ cmd: 'get_messages_in_conversation' })
  async getMessagesInConversation(
    @Payload()
    data: {
      conversationId: string;
      userId: string;
      limit: number;
      offset: number;
    },
  ) {
    return this.queryBus.execute(
      new GetMessagesInConversationQuery(
        data.conversationId,
        data.userId,
        data.limit || 50,
        data.offset || 0,
      ),
    );
  }

  @MessagePattern({ cmd: 'send_message' })
  async sendMessage(
    @Payload()
    data: {
      senderId: string;
      conversationId: string;
      content?: string;
      mediaUrl?: string;
    },
  ) {
    return this.commandBus.execute(
      new PostMessageCommand(
        data.senderId,
        data.conversationId,
        data.content,
        data.mediaUrl,
      ),
    );
  }

  @MessagePattern({ cmd: 'get_message_by_id' })
  async getMessageById(@Payload() data: { messageId: string; userId: string }) {
    return this.queryBus.execute(
      new GetMessageByIdQuery(data.messageId, data.userId),
    );
  }

  @MessagePattern({ cmd: 'update_message' })
  async updateMessage(
    @Payload() data: { messageId: string; userId: string; content: string },
  ) {
    return this.commandBus.execute(
      new UpdateMessageCommand(data.messageId, data.userId, data.content),
    );
  }

  @MessagePattern({ cmd: 'delete_message' })
  async deleteMessage(@Payload() data: { messageId: string; userId: string }) {
    await this.commandBus.execute(
      new DeleteMessageCommand(data.messageId, data.userId),
    );
    return { success: true };
  }

  @MessagePattern({ cmd: 'mark_message_as_read' })
  async markMessageAsRead(
    @Payload() data: { messageId: string; userId: string },
  ) {
    return this.commandBus.execute(
      new MarkMessageAsReadCommand(data.messageId, data.userId),
    );
  }
}
