import { NestFactory } from '@nestjs/core';
import { CommunityServiceModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(CommunityServiceModule);
  await app.listen(process.env.port ?? 3000);
}
bootstrap();
