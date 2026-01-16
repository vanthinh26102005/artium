import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { MessagingModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(MessagingModule);

  const configService = app.get(ConfigService);
  const port = configService.get<number>('MESSAGING_SERVICE_PORT') || 3004;

  // Enable CORS for frontend
  app.enableCors({
    origin: ['http://localhost:3001', 'http://localhost:3000'],
    credentials: true,
  });

  // Enable validation
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );

  // Set global prefix for REST API
  app.setGlobalPrefix('api');

  // Serve static files for uploads
  const express = await import('express');
  app.use('/uploads', express.static('uploads'));

  await app.listen(port);
  console.log(`Messaging service is running on http://localhost:${port}`);
}
bootstrap();
