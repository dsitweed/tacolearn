import { z } from 'zod';

import { isoDateTimeSchema, messageResponseSchema } from './common.js';
import { userRoleSchema } from './enums.js';

const emailInputSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email());

const trimmedStringSchema = (maxLength: number) =>
  z.string().trim().min(1).max(maxLength);

const optionalTrimmedStringSchema = (maxLength: number) =>
  z.string().trim().max(maxLength);

export const passwordSchema = z
  .string()
  .min(6)
  .max(50)
  .regex(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
    'Password must contain at least 1 uppercase letter, 1 lowercase letter and 1 number',
  );

export const loginInputSchema = z
  .object({
    email: emailInputSchema,
    password: z.string().min(6).max(50),
  })
  .strict();
export type LoginInput = z.infer<typeof loginInputSchema>;

export const registerInputSchema = z
  .object({
    email: emailInputSchema,
    password: passwordSchema,
    role: z.enum(['STUDENT', 'TEACHER']),
    firstName: trimmedStringSchema(100),
    lastName: trimmedStringSchema(100),
    phone: z.string().max(10),
    avatar: optionalTrimmedStringSchema(500).optional(),
    dateOfBirth: z.iso.date(),
    occupation: trimmedStringSchema(100),
    workplace: trimmedStringSchema(100),
    idCardFrontPhoto: optionalTrimmedStringSchema(500).optional(),
    idCardBackPhoto: optionalTrimmedStringSchema(500).optional(),
    portraitPhoto: optionalTrimmedStringSchema(500).optional(),
  })
  .strict();
export type RegisterInput = z.infer<typeof registerInputSchema>;

export const requestEmailInputSchema = z
  .object({ email: emailInputSchema })
  .strict();
export type RequestEmailInput = z.infer<typeof requestEmailInputSchema>;

export const verifyEmailInputSchema = z
  .object({ token: z.string().min(1) })
  .strict();
export type VerifyEmailInput = z.infer<typeof verifyEmailInputSchema>;

export const resetPasswordInputSchema = z
  .object({
    token: z.string().min(1),
    password: passwordSchema,
  })
  .strict();
export type ResetPasswordInput = z.infer<typeof resetPasswordInputSchema>;

export const updatePasswordInputSchema = z
  .object({
    currentPassword: z.string().min(6).max(50),
    password: passwordSchema,
    confirmPassword: z.string().min(6).max(50),
  })
  .strict()
  .refine((value) => value.password === value.confirmPassword, {
    message: 'Password confirmation does not match',
    path: ['confirmPassword'],
  });
export type UpdatePasswordInput = z.infer<typeof updatePasswordInputSchema>;

export const userProfileViewSchema = z.object({
  id: z.string(),
  userId: z.string(),
  firstName: z.string(),
  lastName: z.string(),
  phone: z.string().nullable(),
  avatar: z.string().nullable(),
  dateOfBirth: isoDateTimeSchema.nullable(),
  occupation: z.string().nullable(),
  workplace: z.string().nullable(),
  idCardFrontPhoto: z.string().nullable(),
  idCardBackPhoto: z.string().nullable(),
  portraitPhoto: z.string().nullable(),
  createdAt: isoDateTimeSchema,
  updatedAt: isoDateTimeSchema,
});
export type UserProfileView = z.infer<typeof userProfileViewSchema>;

export const userViewSchema = z.object({
  id: z.string(),
  email: z.string(),
  role: userRoleSchema,
  isActive: z.boolean(),
  emailVerifiedAt: isoDateTimeSchema.nullable(),
  lastLoginAt: isoDateTimeSchema.nullable(),
  deletedAt: isoDateTimeSchema.nullable(),
  profile: userProfileViewSchema.nullable(),
  createdAt: isoDateTimeSchema,
  updatedAt: isoDateTimeSchema,
});
export type UserView = z.infer<typeof userViewSchema>;

export const loginResponseSchema = z.object({ user: userViewSchema });
export type LoginResponse = z.infer<typeof loginResponseSchema>;

export const registerResponseSchema = z.object({
  user: userViewSchema,
  developmentToken: z.string().optional(),
});
export type RegisterResponse = z.infer<typeof registerResponseSchema>;

export const userResponseSchema = userViewSchema;
export type UserResponse = UserView;

export const authMessageResponseSchema = messageResponseSchema;
export type AuthMessageResponse = z.infer<typeof authMessageResponseSchema>;
