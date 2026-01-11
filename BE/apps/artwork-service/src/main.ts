import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { ArtworkServiceModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AllExceptionsFilter } from './presentation/http/filters';
import { LoggingInterceptor } from './presentation/http/interceptors';

async function bootstrap() {
  const app = await NestFactory.create(ArtworkServiceModule);

  app.enableCors({
    origin: process.env.CORS_ORIGIN || '*',
    credentials: true,
  });

  app.useGlobalFilters(new AllExceptionsFilter());

  app.useGlobalInterceptors(new LoggingInterceptor());

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    })
  );

  const config = new DocumentBuilder()
    .setTitle('Artwork Service API')
    .setDescription('API documentation for Artwork Service with standardized error handling')
    .setVersion('1.0')
    .addBearerAuth()
    .addServer(`http://localhost:${process.env.PORT ?? 3003}`, 'Local Development')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  const port = process.env.PORT ?? 3003;
  await app.listen(port);

  Logger.log(`🚀 Artwork Service running on: http://localhost:${port}`, 'Bootstrap');
  Logger.log(`📝 Swagger UI: http://localhost:${port}/api`, 'Bootstrap');
  Logger.log(`🛡️ Global exception filter and validation enabled`, 'Bootstrap');
}

bootstrap();
