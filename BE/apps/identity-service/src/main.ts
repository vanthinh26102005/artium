import { NestFactory } from '@nestjs/core';
import { IdentityServiceModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(IdentityServiceModule);
  await app.listen(process.env.port ?? 3001);
}
bootstrap();
