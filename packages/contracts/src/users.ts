import { z } from 'zod';

import { userViewSchema } from './auth.js';

const trimmedOptionalString = (maxLength: number) =>
  z.string().trim().max(maxLength);

export const updateProfileInputSchema = z
  .object({
    firstName: trimmedOptionalString(100).optional(),
    lastName: trimmedOptionalString(100).optional(),
    phone: trimmedOptionalString(10).optional(),
    avatar: trimmedOptionalString(500).optional(),
    dateOfBirth: z.iso.date().optional(),
    occupation: trimmedOptionalString(100).optional(),
    workplace: trimmedOptionalString(100).optional(),
    idCardFrontPhoto: trimmedOptionalString(500).optional(),
    idCardBackPhoto: trimmedOptionalString(500).optional(),
    portraitPhoto: trimmedOptionalString(500).optional(),
  })
  .strict();
export type UpdateProfileInput = z.infer<typeof updateProfileInputSchema>;

export const updateProfileResponseSchema = userViewSchema;
export type UpdateProfileResponse = z.infer<typeof updateProfileResponseSchema>;
