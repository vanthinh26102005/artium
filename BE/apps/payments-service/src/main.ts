import { NestFactory } from '@nestjs/core';
import { Logger, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PaymentsServiceModule } from './app.module';

async function bootstrap() {
  const logger = new Logger('PaymentsService');

  try {
    const app = await NestFactory.create(PaymentsServiceModule, {
      logger: ['log', 'error', 'warn', 'debug', 'verbose'],
    });

    const configService = app.get(ConfigService);

    // Enable CORS
    app.enableCors({
      origin: true,
      credentials: true,
    });

    // Enable validation pipes
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );

    // Get port from config or default
    const port = configService.get<number>('PORT') || 3005;

    await app.listen(port);

    logger.log(`🚀 Payments Service is running on: http://localhost:${port}`);
    logger.log(`📊 GraphQL Playground: http://localhost:${port}/graphql`);
  } catch (error) {
    logger.error('Failed to start Payments Service', error);
    process.exit(1);
  }
}

bootstrap();
