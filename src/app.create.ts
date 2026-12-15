import { INestApplication, ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

export function  appCreate(app: INestApplication) {
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  const swaggerConfig = new DocumentBuilder()
    .setVersion('1.0')
    .setTitle('My Very Good API')
    .setDescription('Hello everybody!')
    .setTermsOfService('/terms')
    .addServer('http://localhost:3000') // появится в дропдауне сервер для тестирования

    .build();

  // instantiate Document (Swagger)

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('docs', app, document);

  app.enableCors();
}