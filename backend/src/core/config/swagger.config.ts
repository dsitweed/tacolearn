import { DocumentBuilder } from '@nestjs/swagger';

export function buildSwaggerConfig(appUrl: string) {
  return new DocumentBuilder()
    .setTitle('TacoLearn API')
    .setDescription(
      'Backend API for the TacoLearn application.\n\n' +
        '## Response Format\n' +
        'All responses follow a standardized format:\n' +
        '- **statusCode**: HTTP status code\n' +
        '- **message**: Human-readable message\n' +
        '- **data**: Response data (object or array)\n' +
        '- **pagination**: (Optional) Pagination metadata for list endpoints\n\n' +
        '## Schemas\n' +
        'Request and response schemas come from `@tacolearn/contracts`; regenerate\n' +
        'this document with `pnpm run openapi:generate` after changing a contract.',
    )
    .setVersion('1.0.0')
    .addServer(appUrl, 'Development server')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Enter JWT token',
      },
      'JWT-auth',
    )
    .addTag('Auth', 'Authentication endpoints')
    .addTag('Users', 'User management endpoints')
    .addTag('Uploads', 'File upload endpoints')
    .build();
}
