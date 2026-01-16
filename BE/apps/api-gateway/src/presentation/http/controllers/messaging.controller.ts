import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { firstValueFrom } from 'rxjs';
import { MICROSERVICES } from '../../../config';
import { JwtAuthGuard } from '@app/auth';
import { CreateConversationDto, SendMessageDto } from '@app/common';

@ApiTags('Messaging')
@Controller('messaging')
export class MessagingController {
  constructor(
    @Inject(MICROSERVICES.MESSAGING_SERVICE)
    private readonly messagingClient: ClientProxy,
  ) {}

  @Get('conversations')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all conversations' })
  @ApiResponse({
    status: 200,
    description: 'Conversations retrieved successfully',
  })
  async getConversations() {
    return firstValueFrom(
      this.messagingClient.send({ cmd: 'get_conversations' }, {}),
    );
  }

  @Get('conversations/:id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get conversation by ID' })
  @ApiParam({ name: 'id', type: 'string', description: 'Conversation ID' })
  @ApiResponse({
    status: 200,
    description: 'Conversation retrieved successfully',
  })
  @ApiResponse({ status: 404, description: 'Conversation not found' })
  async getConversationById(@Param('id') id: string) {
    return firstValueFrom(
      this.messagingClient.send({ cmd: 'get_conversation_by_id' }, { id }),
    );
  }

  @Post('conversations')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create new conversation' })
  @ApiBody({ type: CreateConversationDto })
  @ApiResponse({
    status: 201,
    description: 'Conversation created successfully',
  })
  @ApiResponse({ status: 400, description: 'Invalid input data' })
  async createConversation(@Body() data: CreateConversationDto) {
    return firstValueFrom(
      this.messagingClient.send({ cmd: 'create_conversation' }, data),
    );
  }

  @Post('messages')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Send message' })
  @ApiBody({ type: SendMessageDto })
  @ApiResponse({ status: 201, description: 'Message sent successfully' })
  @ApiResponse({ status: 400, description: 'Invalid input data' })
  async sendMessage(@Body() data: SendMessageDto) {
    return firstValueFrom(
      this.messagingClient.send({ cmd: 'send_message' }, data),
    );
  }

  @Get('messages/:conversationId')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get messages by conversation ID' })
  @ApiParam({
    name: 'conversationId',
    type: 'string',
    description: 'Conversation ID',
  })
  @ApiResponse({ status: 200, description: 'Messages retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Conversation not found' })
  async getMessages(@Param('conversationId') conversationId: string) {
    return firstValueFrom(
      this.messagingClient.send({ cmd: 'get_messages' }, { conversationId }),
    );
  }
}
