import { ITransactionService, TransactionService } from '@app/common';
import { Module, OnApplicationBootstrap } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { CqrsModule } from '@nestjs/cqrs';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OutboxEntity, OutboxModule } from 'libs/outbox';

import {
  Artwork,
  ArtworkFolder,
  GcsStorageService,
  IArtworkFolderRepository,
  IArtworkRepository,
  ITagRepository,
  Tag,
} from './domain';

import {
  ArtworkFolderRepository,
  ArtworkRepository,
  TagRepository,
} from './infrastructure';

import {
  ArtworkFoldersController,
  ArtworksController,
  HealthController,
  TagsController,
  UploadController,
} from './presentation';
import {
  ArtworkFoldersMicroserviceController,
  ArtworkMicroserviceController,
  TagsMicroserviceController,
  UploadMicroserviceController,
} from './presentation/microservice';

import {
  AddImagesToArtworkHandler,
  BulkDeleteArtworksHandler,
  BulkMoveArtworksHandler,
  BulkUpdateArtworkStatusHandler,
  CountArtworksByStatusHandler,
  CountArtworksInFolderHandler,
  CreateArtworkFolderHandler,
  CreateArtworkHandler,
  CreateDefaultRootFolderHandler,
  CreateTagHandler,
  DeleteArtworkFolderHandler,
  DeleteArtworkHandler,
  DeleteTagHandler,
  DuplicateArtworkHandler,
  FindArtworksByTagsHandler,
  FindArtworksInFolderHandler,
  GetArtworkFolderHandler,
  GetArtworkHandler,
  GetFolderTreeHandler,
  GetTagHandler,
  ListArtworkFoldersHandler,
  ListArtworksHandler,
  ListTagsHandler,
  MarkArtworkAsSoldHandler,
  MoveArtworkFolderHandler,
  RemoveImagesFromArtworkHandler,
  ReorderFoldersHandler,
  SearchArtworksHandler,
  SearchTagsHandler,
  ToggleFolderVisibilityHandler,
  UpdateArtworkFolderHandler,
  UpdateArtworkHandler,
  UpdateArtworkImagesHandler,
  UpdateTagHandler,
} from './application';
import { SeederModule } from './db/seeder.module';
import { SeederService } from './db/seeder.service';

export const CommandHandlers = [
  CreateArtworkFolderHandler,
  CreateDefaultRootFolderHandler,
  DeleteArtworkFolderHandler,
  MoveArtworkFolderHandler,
  ReorderFoldersHandler,
  ToggleFolderVisibilityHandler,
  UpdateArtworkFolderHandler,

  AddImagesToArtworkHandler,
  BulkDeleteArtworksHandler,
  BulkMoveArtworksHandler,
  BulkUpdateArtworkStatusHandler,
  CreateArtworkHandler,
  DeleteArtworkHandler,
  DuplicateArtworkHandler,
  MarkArtworkAsSoldHandler,
  RemoveImagesFromArtworkHandler,
  UpdateArtworkHandler,
  UpdateArtworkImagesHandler,

  CreateTagHandler,
  UpdateTagHandler,
  DeleteTagHandler,
];

export const QueryHandlers = [
  CountArtworksInFolderHandler,
  FindArtworksInFolderHandler,
  GetArtworkFolderHandler,
  GetFolderTreeHandler,
  ListArtworkFoldersHandler,

  CountArtworksByStatusHandler,
  FindArtworksByTagsHandler,
  GetArtworkHandler,
  ListArtworksHandler,
  SearchArtworksHandler,

  GetTagHandler,
  ListTagsHandler,
  SearchTagsHandler,
];

export const Repositories = [
  { provide: ITagRepository, useClass: TagRepository },
  { provide: IArtworkFolderRepository, useClass: ArtworkFolderRepository },
  { provide: IArtworkRepository, useClass: ArtworkRepository },
];

export const Services = [
  { provide: ITransactionService, useClass: TransactionService },
  GcsStorageService,
];

export const Controllers = [
  HealthController,
  ArtworksController,
  ArtworkFoldersController,
  TagsController,
  UploadController,
  ArtworkMicroserviceController,
  TagsMicroserviceController,
  ArtworkFoldersMicroserviceController,
  UploadMicroserviceController,
];

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: './apps/artwork-service/.env.local',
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
        entities: [Artwork, ArtworkFolder, Tag, OutboxEntity],
        synchronize: true,
      }),
    }),
    TypeOrmModule.forFeature([Artwork, ArtworkFolder, Tag, OutboxEntity]),

    OutboxModule,
    CqrsModule,
    SeederModule,
  ],
  controllers: [...Controllers],
  providers: [
    ...CommandHandlers,
    ...QueryHandlers,
    ...Repositories,
    ...Services,
  ],
  exports: [ConfigModule],
})
export class ArtworkServiceModule implements OnApplicationBootstrap {
  constructor(private readonly seederService: SeederService) {}

  async onApplicationBootstrap() {
    await this.seederService.seed();
  }
}
