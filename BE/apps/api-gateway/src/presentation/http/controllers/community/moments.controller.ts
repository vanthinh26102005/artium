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

type ListMomentsQuery = {
  skip?: number;
  take?: number;
  includeArchived?: boolean;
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

@ApiTags('Community - Moments')
@Controller('community/moments')
export class CommunityMomentsController {
  constructor(
    @Inject(MICROSERVICES.COMMUNITY_SERVICE)
    private readonly communityClient: ClientProxy,
  ) {}

  @Get('user/:userId')
  @ApiOperation({ summary: 'List moments by user' })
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
    name: 'includeArchived',
    required: false,
    type: Boolean,
    description: 'Include archived moments',
  })
  @ApiResponse({
    status: 200,
    description: 'User moments retrieved successfully',
  })
  async listUserMoments(
    @Param('userId') userId: string,
    @Query('skip') skip?: string,
    @Query('take') take?: string,
    @Query('includeArchived') includeArchived?: string,
  ) {
    const options: ListMomentsQuery = {
      skip: parseOptionalNumber(skip),
      take: parseOptionalNumber(take),
      includeArchived: parseOptionalBoolean(includeArchived),
    };

    return sendRpc(
      this.communityClient,
      { cmd: 'list_user_moments' },
      { userId, options },
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get moment by ID' })
  @ApiParam({ name: 'id', type: 'string', description: 'Moment ID' })
  @ApiResponse({
    status: 200,
    description: 'Moment retrieved successfully',
  })
  async getMomentById(@Param('id') id: string) {
    return sendRpc(this.communityClient, { cmd: 'get_moment' }, { id });
  }
}
