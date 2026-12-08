import { z } from 'zod';

export type JsonPrimitive = string | number | boolean | null;
export type JsonValue = JsonPrimitive | JsonValue[] | { [key: string]: JsonValue };

export const isoDateTimeSchema = z.iso.datetime();

export const paginationMetaSchema = z.object({
  page: z.number().int().nonnegative(),
  limit: z.number().int().positive(),
  total: z.number().int().nonnegative(),
  totalPages: z.number().int().nonnegative(),
  hasNext: z.boolean(),
  hasPrev: z.boolean(),
});
export type PaginationMeta = z.infer<typeof paginationMetaSchema>;

export interface ApiResponse<T = JsonValue> {
  statusCode: number;
  message: string;
  data: T;
  pagination?: PaginationMeta;
}

export interface ApiError {
  statusCode: number;
  message: string;
  error?: string;
  details?: JsonValue;
}

export const messageResponseSchema = z.object({
  message: z.string(),
  developmentToken: z.string().optional(),
});
export type MessageResponse = z.infer<typeof messageResponseSchema>;
