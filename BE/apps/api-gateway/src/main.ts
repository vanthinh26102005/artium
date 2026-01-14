import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { ApiGatewayModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AllExceptionsFilter } from './presentation/http/filters';
import { LoggingInterceptor } from './presentation/http/interceptors';

async function bootstrap() {
  const logger = new Logger('ApiGateway');

  const app = await NestFactory.create(ApiGatewayModule, {
    logger: ['log', 'error', 'warn', 'debug', 'verbose'],
  });

  app.setGlobalPrefix('api');

  app.enableCors({
    origin: true,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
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

  const mainConfig = new DocumentBuilder()
    .setTitle('Artium API Gateway')
    .setDescription('Centralized API Gateway for Artium microservices\n\n' +
      '## Available Services\n' +
      '- **Identity Service**: `/api/identity/*` - [View Docs](/api/identity/docs)\n' +
      '- **Artwork Service**: `/api/artwork/*` - [View Docs](/api/artwork/docs)\n' +
      '- **Payments Service**: `/api/payments/*` - [View Docs](/api/payments/docs)\n' +
      '- **Orders Service**: `/api/orders/*` - [View Docs](/api/orders/docs)\n' +
      '- **Messaging Service**: `/api/messaging/*` - [View Docs](/api/messaging/docs)\n' +
      '- **Notifications Service**: `/api/notifications/*` - [View Docs](/api/notifications/docs)')
    .setVersion('1.0')
    .addBearerAuth()
    .addServer(`http://localhost:${process.env.PORT || 8081}`, 'Local Development')
    .addTag('Identity', 'Identity Service - User authentication and management')
    .addTag('Artwork', 'Artwork Service - Artwork management')
    .addTag('Payments', 'Payments Service - Payment processing')
    .addTag('Orders', 'Orders Service - Order management')
    .addTag('Messaging', 'Messaging Service - Real-time messaging')
    .addTag('Notifications', 'Notifications Service - Notification management')
    .build();

  const mainDocument = SwaggerModule.createDocument(app, mainConfig);

  SwaggerModule.setup('api-docs', app, mainDocument);

  const createServiceSwagger = (
    serviceName: string,
    title: string,
    description: string,
    tag: string,
    path: string
  ) => {
    const serviceConfig = new DocumentBuilder()
      .setTitle(title)
      .setDescription(description)
      .setVersion('1.0')
      .addBearerAuth()
      .addServer(`http://localhost:${process.env.PORT || 8081}`, 'Local Development')
      .addTag(tag)
      .build();

    const serviceDocument = SwaggerModule.createDocument(app, serviceConfig, {
      include: [],
      deepScanRoutes: true,
    });

    serviceDocument.paths = Object.fromEntries(
      Object.entries(serviceDocument.paths).filter(([path]) =>
        path.startsWith(`/api/${serviceName}`)
      )
    );

    SwaggerModule.setup(path, app, serviceDocument, {
      customSiteTitle: title,
    });
  };

  createServiceSwagger(
    'identity',
    'Identity Service API',
    'User authentication, registration, and profile management',
    'Identity',
    'api/identity/docs'
  );
  createServiceSwagger(
    'artwork',
    'Artwork Service API',
    'Artwork management, folders, tags, and image uploads',
    'Artwork',
    'api/artwork/docs'
  );
  createServiceSwagger(
    'payments',
    'Payments Service API',
    'Payment processing, Stripe integration, and transactions',
    'Payments',
    'api/payments/docs'
  );
  createServiceSwagger(
    'orders',
    'Orders Service API',
    'Order management and tracking',
    'Orders',
    'api/orders/docs'
  );
  createServiceSwagger(
    'messaging',
    'Messaging Service API',
    'Real-time messaging and conversations',
    'Messaging',
    'api/messaging/docs'
  );
  createServiceSwagger(
    'notifications',
    'Notifications Service API',
    'Notification management and delivery',
    'Notifications',
    'api/notifications/docs'
  );

  const port = process.env.PORT || 8081;
  await app.listen(port);

  logger.log(`API Gateway running on: http://localhost:${port}`);
  logger.log(`Main Swagger UI: http://localhost:${port}/api-docs`);
  logger.log(`API Base URL: http://localhost:${port}/api`);
  logger.log(`\nService-Specific Documentation:`);
  logger.log(`   - Identity:      http://localhost:${port}/api/identity/docs`);
  logger.log(`   - Artwork:       http://localhost:${port}/api/artwork/docs`);
  logger.log(`   - Payments:      http://localhost:${port}/api/payments/docs`);
  logger.log(`   - Orders:        http://localhost:${port}/api/orders/docs`);
  logger.log(`   - Messaging:     http://localhost:${port}/api/messaging/docs`);
  logger.log(`   - Notifications: http://localhost:${port}/api/notifications/docs`);
  logger.log(`\nCORS enabled for all origins`);
  logger.log(`Global exception filter and validation enabled`);
}

bootstrap();
