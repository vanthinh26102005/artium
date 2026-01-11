import { NestFactory } from '@nestjs/core';
import { ArtworkServiceModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(ArtworkServiceModule);

  const config = new DocumentBuilder()
    .setTitle('Artwork Service API')
    .setDescription('API documentation for Artwork Service')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  await app.listen(process.env.PORT ?? 3003);
  console.log(`Server running on: http://localhost:${process.env.PORT ?? 3003}`);
  console.log(`Swagger UI available on: http://localhost:${process.env.PORT ?? 3003}/api`);
}

bootstrap();
