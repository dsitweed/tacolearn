import type { JsonValue as ContractJsonValue } from '@tacolearn/contracts';

export type {
  ApiError,
  ApiResponse,
  JsonPrimitive,
  LoginResponse,
  PaginationMeta,
} from '@tacolearn/contracts';

export type JsonValue = ContractJsonValue;
export type JsonObject = { [key: string]: JsonValue };
export type JsonRequestBody = object | JsonValue;

export interface ChangePasswordRequest {
  currentPassword: string;
  password: string;
  confirmPassword: string;
}

// Chat API Types
export interface SendMessageRequest {
  content: string;
  messageType?: 'TEXT' | 'IMAGE' | 'FILE';
}

export interface MessageListQuery {
  page?: number;
  limit?: number;
  before?: string; // Message ID for pagination
}
