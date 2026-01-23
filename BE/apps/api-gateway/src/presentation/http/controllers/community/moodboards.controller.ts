import {
  Controller,
  Get,
  Inject,
  Param,
  Query,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import {
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { MICROSERVICES } from '../../../../config';
import { sendRpc } from '../../utils';

type ListMoodboardsQuery = {
  skip?: number;
  take?: number;
  includePrivate?: boolean;
};

const parseOptionalNumber = (value?: string) => {
  if (!value) {
    return undefined;
  }
  const parsed = parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : undefined;
};

const parseOptionalBoolean = (value?: string) => {
  if (value === undefined) {
    return undefined;
  }
  if (value === 'true' || value === '1') {
    return true;
  }
  if (value === 'false' || value === '0') {
    return false;
  }
  return undefined;
};

@ApiTags('Community - Moodboards')
@Controller('community/moodboards')
export class CommunityMoodboardsController {
  constructor(
    @Inject(MICROSERVICES.COMMUNITY_SERVICE)
    private readonly communityClient: ClientProxy,
  ) {}

  @Get('user/:userId')
  @ApiOperation({ summary: 'List moodboards by user' })
  @ApiParam({ name: 'userId', type: 'string', description: 'User ID' })
  @ApiQuery({
    name: 'skip',
    required: false,
    type: Number,
    description: 'Number of records to skip',
  })
  @ApiQuery({
    name: 'take',
    required: false,
    type: Number,
    description: 'Number of records to take',
  })
  @ApiQuery({
    name: 'includePrivate',
    required: false,
    type: Boolean,
    description: 'Include private moodboards',
  })
  @ApiResponse({
    status: 200,
    description: 'User moodboards retrieved successfully',
  })
  async listUserMoodboards(
    @Param('userId') userId: string,
    @Query('skip') skip?: string,
    @Query('take') take?: string,
    @Query('includePrivate') includePrivate?: string,
  ) {
    const options: ListMoodboardsQuery = {
      skip: parseOptionalNumber(skip),
      take: parseOptionalNumber(take),
      includePrivate: parseOptionalBoolean(includePrivate),
    };

    return sendRpc(
      this.communityClient,
      { cmd: 'list_user_moodboards' },
      { userId, options },
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get moodboard by ID' })
  @ApiParam({ name: 'id', type: 'string', description: 'Moodboard ID' })
  @ApiResponse({
    status: 200,
    description: 'Moodboard retrieved successfully',
  })
  async getMoodboardById(@Param('id') id: string) {
    return sendRpc(this.communityClient, { cmd: 'get_moodboard' }, { id });
  }
}
