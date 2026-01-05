import { NestFactory } from '@nestjs/core';
import { ArtworkServiceModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(ArtworkServiceModule);
  await app.listen(process.env.port ?? 3003);
}
bootstrap();
