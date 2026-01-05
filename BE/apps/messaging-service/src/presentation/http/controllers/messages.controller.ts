import { Controller, Get, Post, Put, Delete, Body, Param, Query } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { PostMessageCommand } from '../../../application/commands/PostMessage.command';
import { UpdateMessageCommand } from '../../../application/commands/UpdateMessage.command';
import { DeleteMessageCommand } from '../../../application/commands/DeleteMessage.command';
import { MarkMessageAsReadCommand } from '../../../application/commands/MarkMessageAsRead.command';
import { GetMessageByIdQuery } from '../../../application/queries/GetMessageById.query';
import { Message } from '../../../domain/entities/message.entity';
import { ReadReceipt } from '../../../domain/entities/read-receipt.entity';

@Controller('messages')
export class MessagesController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get(':messageId')
  async getMessageById(
    @Param('messageId') messageId: string,
    @Query('userId') userId: string,
  ): Promise<Message> {
    return this.queryBus.execute(new GetMessageByIdQuery(messageId, userId));
  }

  @Post()
  async postMessage(
    @Body() body: {
      senderId: string;
      conversationId: string;
      content?: string;
      mediaUrl?: string;
    },
  ): Promise<Message> {
    return this.commandBus.execute(
      new PostMessageCommand(
        body.senderId,
        body.conversationId,
        body.content,
        body.mediaUrl,
      ),
    );
  }

  @Put(':messageId')
  async updateMessage(
    @Param('messageId') messageId: string,
    @Body() body: { userId: string; content: string },
  ): Promise<Message> {
    return this.commandBus.execute(
      new UpdateMessageCommand(messageId, body.userId, body.content),
    );
  }

  @Delete(':messageId')
  async deleteMessage(
    @Param('messageId') messageId: string,
    @Body() body: { userId: string },
  ): Promise<void> {
    await this.commandBus.execute(
      new DeleteMessageCommand(messageId, body.userId),
    );
  }

  @Post('read')
  async markMessageAsRead(
    @Body() body: { messageId: string; userId: string },
  ): Promise<ReadReceipt> {
    return this.commandBus.execute(
      new MarkMessageAsReadCommand(body.messageId, body.userId),
    );
  }
}
