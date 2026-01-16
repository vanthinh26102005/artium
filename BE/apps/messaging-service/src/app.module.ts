import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MulterModule } from '@nestjs/platform-express';
import { CreateConversationCommandHandler } from './application/commands/handlers/CreateConversation.command.handler';
import { PostMessageCommandHandler } from './application/commands/handlers/PostMessage.command.handler';
import { UpdateMessageCommandHandler } from './application/commands/handlers/UpdateMessage.command.handler';
import { DeleteMessageCommandHandler } from './application/commands/handlers/DeleteMessage.command.handler';
import { MarkMessageAsReadCommandHandler } from './application/commands/handlers/MarkMessageAsRead.command.handler';
import { GetConversationsForUserQueryHandler } from './application/queries/handlers/GetConversationsForUser.query.handler';
import { GetConversationByIdQueryHandler } from './application/queries/handlers/GetConversationById.query.handler';
import { GetMessageByIdQueryHandler } from './application/queries/handlers/GetMessageById.query.handler';
import { GetMessagesInConversationQueryHandler } from './application/queries/handlers/GetMessagesInConversation.query.handler';
import { ConversationParticipant } from './domain/entities/conversation-participant.entity';
import { Conversation } from './domain/entities/conversation.entity';
import { Message } from './domain/entities/message.entity';
import { ReadReceipt } from './domain/entities/read-receipt.entity';
import { MessagingGateway } from './presentation/gateways/messaging.gateway';
import { ConversationsController } from './presentation/http/controllers/conversations.controller';
import { MessagesController } from './presentation/http/controllers/messages.controller';
import { UploadController } from './presentation/http/controllers/upload.controller';
import { OutboxEntity } from 'libs/outbox';

export const CommandHandlers = [
  PostMessageCommandHandler,
  CreateConversationCommandHandler,
  UpdateMessageCommandHandler,
  DeleteMessageCommandHandler,
  MarkMessageAsReadCommandHandler,
];

export const QueryHandlers = [
  GetConversationsForUserQueryHandler,
  GetConversationByIdQueryHandler,
  GetMessageByIdQueryHandler,
  GetMessagesInConversationQueryHandler,
];

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: './apps/messaging-service/.env.local',
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get<string>('DB_HOST'),
        port: +(configService.get<number>('DB_PORT') as number),
        username: configService.get<string>('DB_USER'),
        password: configService.get<string>('DB_PASS'),
        database: configService.get<string>('DB_NAME'),
        entities: [
          Conversation,
          Message,
          ConversationParticipant,
          ReadReceipt,
          OutboxEntity,
        ],
        synchronize: true,
      }),
    }),
    TypeOrmModule.forFeature([
      Conversation,
      Message,
      ConversationParticipant,
      ReadReceipt,
    ]),
    CqrsModule,
    HttpModule,
    MulterModule.register({
      dest: './uploads',
    }),
  ],
  controllers: [ConversationsController, MessagesController, UploadController],
  providers: [MessagingGateway, ...CommandHandlers, ...QueryHandlers],
})
export class MessagingModule {}
