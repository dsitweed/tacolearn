import { z } from 'zod';

import { uploadPurposeSchema } from './enums.js';

export const fileInfoInputSchema = z
  .object({
    fileName: z.string().min(1),
    contentType: z.string().min(1),
    fileId: z.string().min(1),
  })
  .strict();
export type FileInfoInput = z.infer<typeof fileInfoInputSchema>;

export const createPresignedUrlsInputSchema = z
  .object({
    files: z.array(fileInfoInputSchema).min(1).max(10),
    resourceId: z.string().min(1),
    purpose: uploadPurposeSchema,
  })
  .strict();
export type CreatePresignedUrlsInput = z.infer<
  typeof createPresignedUrlsInputSchema
>;

export const presignedUrlSchema = z.object({
  fileId: z.string(),
  key: z.string(),
  uploadUrl: z.string(),
  fileUrl: z.string(),
});
export type PresignedUrlView = z.infer<typeof presignedUrlSchema>;

export const deleteObjectInputSchema = z
  .object({
    key: z.string().min(1),
    purpose: uploadPurposeSchema,
    resourceId: z.string().min(1),
  })
  .strict();
export type DeleteObjectInput = z.infer<typeof deleteObjectInputSchema>;

export const deleteObjectsByPrefixInputSchema = z
  .object({
    prefix: z.string().min(1),
    purpose: uploadPurposeSchema,
    resourceId: z.string().min(1),
  })
  .strict();
export type DeleteObjectsByPrefixInput = z.infer<
  typeof deleteObjectsByPrefixInputSchema
>;
