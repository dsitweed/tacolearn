import { NestFactory } from '@nestjs/core';
import { SwaggerModule } from '@nestjs/swagger';
import * as fs from 'fs';
import * as path from 'path';

import { AppModule } from './app.module';
import { buildSwaggerConfig } from './core/config/swagger.config';

async function generate() {
  const app = await NestFactory.create(AppModule, {
    logger: false,
    abortOnError: false,
  });
  app.setGlobalPrefix('api/v1');

  const appUrl = process.env.APP_URL ?? 'http://localhost:3005';
  const document = SwaggerModule.createDocument(
    app,
    buildSwaggerConfig(appUrl),
  );
  const outputPath = path.resolve(process.cwd(), 'swagger.json');
  fs.writeFileSync(outputPath, JSON.stringify(document, null, 2));

  await app.close();
  console.log(`OpenAPI document written to ${outputPath}`);
}

generate().catch((error) => {
  console.error('OpenAPI generation failed:', error);
  process.exitCode = 1;
});
