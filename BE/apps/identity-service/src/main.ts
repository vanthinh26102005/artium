import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { IdentityServiceModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AllExceptionsFilter } from './presentation/http/filters';
import { LoggingInterceptor } from './presentation/http/interceptors';

async function bootstrap() {
  const app = await NestFactory.create(IdentityServiceModule);

  // Enable CORS if needed
  app.enableCors({
    origin: process.env.CORS_ORIGIN || '*',
    credentials: true,
  });

  // Register global exception filter
  app.useGlobalFilters(new AllExceptionsFilter());

  // Register logging interceptor
  app.useGlobalInterceptors(new LoggingInterceptor());

  // Register validation pipe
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

  // Swagger configuration
  const config = new DocumentBuilder()
    .setTitle('Identity Service API')
    .setDescription('API documentation for Identity Service with standardized error handling')
    .setVersion('1.0')
    .addBearerAuth()
    .addServer(`http://localhost:${process.env.PORT ?? 3001}`, 'Local Development')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  const port = process.env.PORT ?? 3001;
  await app.listen(port);

  Logger.log(`🚀 Identity Service running on: http://localhost:${port}`, 'Bootstrap');
  Logger.log(`📝 Swagger UI: http://localhost:${port}/api`, 'Bootstrap');
  Logger.log(`🛡️ Global exception filter and validation enabled`, 'Bootstrap');
}

bootstrap();
