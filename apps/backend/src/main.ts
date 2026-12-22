import { NestFactory } from '@nestjs/core';
import { SwaggerModule } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';
import { PrismaClientExceptionFilter } from 'core/common/filters';
import {
  LoggingInterceptor,
  TransformResponseInterceptor,
} from 'core/common/interceptors';
import * as fs from 'fs';
import * as path from 'path';

import { AppModule } from './app.module';
import { buildSwaggerConfig } from './core/config/swagger.config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const APP_PORT = process.env.APP_PORT || 3005;
  const APP_URL = process.env.APP_URL || `http://localhost:${APP_PORT}`;

  // CORS Configuration
  const allowedOrigins: string[] = process.env.FRONTEND_URL
    ? process.env.FRONTEND_URL.split(',').map((url) => url.trim())
    : ['http://localhost:3000'];

  app.enableCors({
    origin: (
      origin: string | undefined,
      callback: (err: Error | null, allow?: boolean) => void,
    ) => {
      // Allow requests with no origin (like mobile apps or curl requests)
      if (!origin) {
        return callback(null, true);
      }

      if (allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  app.setGlobalPrefix('api/v1');

  app.useGlobalInterceptors(new LoggingInterceptor());
  app.useGlobalInterceptors(new TransformResponseInterceptor());

  app.useGlobalFilters(new PrismaClientExceptionFilter());

  app.use(cookieParser());

  // Swagger Configuration
  const config = buildSwaggerConfig(APP_URL);

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
      tagsSorter: 'alpha',
      operationsSorter: 'alpha',
    },
  });

  const outputPath = path.resolve(process.cwd(), 'swagger.json');
  fs.writeFileSync(outputPath, JSON.stringify(document, null, 2));

  await app.listen(APP_PORT);
  console.log(`🚀 Application is running on: ${APP_URL}/api/v1`);
  console.log(`📚 Swagger documentation: ${APP_URL}/api/docs`);
}

bootstrap().catch((error) => {
  console.error(`Have error when app start ${error}`);
});
