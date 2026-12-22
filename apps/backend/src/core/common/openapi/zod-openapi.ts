import type { ApiBody } from '@nestjs/swagger';
import { z } from 'zod';

type ApiBodySchema = Extract<
  Parameters<typeof ApiBody>[0],
  { schema: unknown }
>['schema'];

export function inputSchema(schema: z.ZodType): ApiBodySchema {
  return z.toJSONSchema(schema, {
    io: 'input',
    target: 'openapi-3.0',
  }) as ApiBodySchema;
}

export function outputSchema(schema: z.ZodType): ApiBodySchema {
  return z.toJSONSchema(schema, {
    io: 'output',
    target: 'openapi-3.0',
  }) as ApiBodySchema;
}

export function apiEnvelopeSchema(data: ApiBodySchema): ApiBodySchema {
  return {
    type: 'object',
    properties: {
      statusCode: { type: 'number' },
      message: { type: 'string' },
      data,
    },
    required: ['statusCode', 'message', 'data'],
  };
}
