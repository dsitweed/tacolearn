import {
  BadRequestException,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import type {
  CreatePresignedUrlsInput,
  DeleteObjectInput,
  DeleteObjectsByPrefixInput,
  PresignedUrlView,
} from '@tacolearn/contracts';
import { PrismaService } from 'core/prisma/prisma.service';
import { randomUUID } from 'crypto';
import type { User } from 'generated/prisma/client';
import { UserRole } from 'generated/prisma/enums';
import { R2StorageService } from 'infrastructure/storage/r2-storage.service';
import { extname } from 'path';

import { UPLOAD_CONFIG, UploadPurpose } from './upload.config';

@Injectable()
export class UploadsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storageService: R2StorageService,
  ) {}
  /**
   * resourceType
      ↓
  validate
        ↓
  check permission
        ↓
  check contentType
        ↓
  generate object key
        ↓
  generate presigned URL
        ↓
  return URL + key
   * @param currentUser 
   * @param createPresignedUrlsDto 
   */
  async presignedUrls(
    currentUser: User,
    createPresignedUrlsInput: CreatePresignedUrlsInput,
  ): Promise<PresignedUrlView[]> {
    const { files, resourceId, purpose } = createPresignedUrlsInput;
    const config = UPLOAD_CONFIG[purpose];

    const isHavePermission = this.checkPermission(
      currentUser,
      purpose as UploadPurpose,
      resourceId,
    );

    if (!isHavePermission) {
      throw new ForbiddenException(
        'You do not have permission to upload this file.',
      );
    }

    const invalidFile = files.find(
      (file) => !config.allowedContentTypes.includes(file.contentType),
    );

    if (invalidFile) {
      throw new BadRequestException(
        `Invalid content type ${invalidFile.contentType} for this upload purpose`,
      );
    }

    const isPublic = config.visibility === 'public';

    return Promise.all(
      files.map((file) => {
        const uniqueKey = `${config.folderPath}/${resourceId}/${randomUUID()}${extname(file.fileName)}`;
        return this.storageService.createPresignedUploadUrl(
          uniqueKey,
          file.contentType,
          file.fileId,
          isPublic,
        );
      }),
    );
  }

  async deleteObject(user: User, deleteObjectInput: DeleteObjectInput) {
    const { purpose, resourceId, key } = deleteObjectInput;
    const isHavePermission = this.checkPermission(
      user,
      purpose as UploadPurpose,
      resourceId,
    );

    if (!isHavePermission) {
      throw new ForbiddenException(
        'You do not have permission to delete this file.',
      );
    }

    return this.storageService.deleteObject(
      key,
      UPLOAD_CONFIG[purpose].visibility === 'public',
    );
  }

  async deleteObjectsByPrefix(
    user: User,
    deleteObjectsByPrefixInput: DeleteObjectsByPrefixInput,
  ) {
    const { purpose, resourceId, prefix } = deleteObjectsByPrefixInput;
    const isHavePermission = this.checkPermission(
      user,
      purpose as UploadPurpose,
      resourceId,
    );

    if (!isHavePermission) {
      throw new ForbiddenException(
        'You do not have permission to delete this file.',
      );
    }

    return this.storageService.deleteObjectsByPrefix(
      prefix,
      UPLOAD_CONFIG[purpose].visibility === 'public',
    );
  }

  checkPermission(
    currentUser: User,
    purpose: UploadPurpose,
    resourceId: string,
  ): boolean {
    if (currentUser.role === UserRole.ADMIN) return true;

    switch (purpose) {
      case UploadPurpose.BUILDING_IMAGE: {
        return false;
      }
      case UploadPurpose.ROOM_IMAGE: {
        return false;
      }
      case UploadPurpose.USER_AVATAR:
      case UploadPurpose.USER_ID_CARD_FRONT_PHOTO:
      case UploadPurpose.USER_ID_CARD_BACK_PHOTO:
      case UploadPurpose.USER_PORTRAIT_PHOTO: {
        return currentUser.id === resourceId;
      }
      case UploadPurpose.PAYMENT_RECEIPT_IMAGE: {
        return false;
      }

      default:
        return false;
    }
  }
}
