import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PostMessageCommand } from '../PostMessage.command';
import { ConversationParticipant } from '../../../domain/entities/conversation-participant.entity';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { Message } from '../../../domain';

@CommandHandler(PostMessageCommand)
export class PostMessageCommandHandler implements ICommandHandler<PostMessageCommand> {
  constructor(
    @InjectRepository(Message)
    private readonly messageRepository: Repository<Message>,
    @InjectRepository(ConversationParticipant)
    private readonly participantRepository: Repository<ConversationParticipant>,
    private readonly httpService: HttpService,
  ) {}

  async execute(command: PostMessageCommand): Promise<Message> {
    const { senderId, conversationId, content, mediaUrl } = command;

    const message = this.messageRepository.create({
      senderId,
      conversationId,
      content,
      mediaUrl,
    });
    const savedMessage = await this.messageRepository.save(message);

    // Assume we have a way to check if users are online
    const onlineUserIds: string[] = []; // This would be populated from a cache or presence service

    const participants = await this.participantRepository.find({
      where: { conversationId },
    });
    const recipientIds = participants
      .map((p) => p.userId)
      .filter((id) => id !== senderId);

    const offlineUserIds = recipientIds.filter(
      (id) => !onlineUserIds.includes(id),
    );

    for (const userId of offlineUserIds) {
      this.notifyUser(userId, `New message in conversation`, conversationId);
    }

    return savedMessage;
  }

  private async notifyUser(userId: string, title: string, message: string) {
    try {
      // As per the prompt, we assume a REST endpoint for the notification-service
      const url = 'http://notification-service/api/v1/notify'; // This should be in a config file
      await firstValueFrom(
        this.httpService.post(url, { userId, title, message }),
      );
    } catch (error) {
      // Handle error (e.g., log it)
      console.error(`Failed to send notification to user ${userId}`, error);
    }
  }
}
