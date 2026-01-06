import { NestFactory } from '@nestjs/core';
import { IdentityServiceModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(IdentityServiceModule);

  const config = new DocumentBuilder()
    .setTitle('Identity Service API')
    .setDescription('API documentation for Identity Service')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  await app.listen(process.env.PORT ?? 3001);
  console.log(`Server running on: http://localhost:${process.env.PORT ?? 3001}`);
  console.log(`Swagger UI available on: http://localhost:${process.env.PORT ?? 3001}/api`);
}

bootstrap();
