import { NestFactory } from '@nestjs/core';
import { EventsRsvpServiceModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(EventsRsvpServiceModule);
  await app.listen(process.env.port ?? 3000);
}
bootstrap();
