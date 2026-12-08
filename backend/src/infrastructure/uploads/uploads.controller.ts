import { Body, Controller, Delete, Post, Query } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import {
  type CreatePresignedUrlsInput,
  createPresignedUrlsInputSchema,
  type DeleteObjectInput,
  deleteObjectInputSchema,
  type DeleteObjectsByPrefixInput,
  deleteObjectsByPrefixInputSchema,
  presignedUrlSchema,
} from '@tacolearn/contracts';
import { CurrentUser } from 'core/common/decorators';
import {
  apiEnvelopeSchema,
  inputSchema,
  outputSchema,
} from 'core/common/openapi/zod-openapi';
import { ZodValidationPipe } from 'core/common/pipes/zod-validation.pipe';
import type { User } from 'generated/prisma/client';

import { UploadsService } from './uploads.service';

@ApiTags('Uploads')
@Controller('uploads')
export class UploadsController {
  constructor(private readonly uploadsService: UploadsService) {}

  @Post('presigned-urls')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: 'Tạo presigned URL để upload file trực tiếp lên storage',
  })
  @ApiBody({ schema: inputSchema(createPresignedUrlsInputSchema) })
  @ApiResponse({
    status: 201,
    description: 'Tạo presigned URL thành công.',
    schema: apiEnvelopeSchema(outputSchema(presignedUrlSchema.array())),
  })
  @ApiResponse({
    status: 400,
    description:
      'Dữ liệu không hợp lệ hoặc `contentType` không được phép với `purpose` đã chọn.',
  })
  presignedUrls(
    @CurrentUser() currentUser: User,
    @Body(new ZodValidationPipe(createPresignedUrlsInputSchema))
    createPresignedUrlsInput: CreatePresignedUrlsInput,
  ) {
    return this.uploadsService.presignedUrls(
      currentUser,
      createPresignedUrlsInput,
    );
  }

  @Delete('object')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: 'Xóa một file từ storage dựa trên key',
  })
  deleteObject(
    @CurrentUser() user: User,
    @Query(new ZodValidationPipe(deleteObjectInputSchema))
    deleteObjectInput: DeleteObjectInput,
  ) {
    return this.uploadsService.deleteObject(user, deleteObjectInput);
  }

  @Delete('prefix')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: 'Xóa các file từ storage dựa trên prefix',
  })
  @ApiResponse({
    status: 200,
    description: 'Xóa file thành công.',
  })
  deleteObjectsByPrefix(
    @CurrentUser() user: User,
    @Query(new ZodValidationPipe(deleteObjectsByPrefixInputSchema))
    deleteObjectsByPrefixInput: DeleteObjectsByPrefixInput,
  ) {
    return this.uploadsService.deleteObjectsByPrefix(
      user,
      deleteObjectsByPrefixInput,
    );
  }
}
