import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import type {
  MessageResponse,
  UpdatePasswordInput,
  UpdateProfileInput,
  UserView,
} from '@tacolearn/contracts';
import * as argon from 'argon2';
import { toUserView } from 'core/common/presenters/user.presenter';
import { PrismaService } from 'core/prisma/prisma.service';
import { User } from 'generated/prisma/client';
import { UserWhereUniqueInput } from 'generated/prisma/models';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findOne(currentUser: User, id: string): Promise<UserView> {
    if (currentUser.id === id) {
      throw new BadRequestException(
        'Use GET /users/me to retrieve your own profile',
      );
    }

    if (currentUser.role !== 'ADMIN') {
      throw new UnauthorizedException(
        'You do not have permission to view this user',
      );
    }

    const user = await this.prisma.user.findUnique({
      where: { id } satisfies UserWhereUniqueInput,
      include: { profile: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return toUserView(user);
  }

  async updateUserProfile(id: string, updateProfileInput: UpdateProfileInput) {
    const { dateOfBirth, ...profile } = updateProfileInput;
    const updatedUser = await this.prisma.user.update({
      where: { id },
      data: {
        profile: {
          update: {
            ...profile,
            ...(dateOfBirth !== undefined && {
              dateOfBirth: new Date(dateOfBirth),
            }),
          },
        },
      },
      include: { profile: true },
    });

    if (!updatedUser.profile) {
      throw new NotFoundException();
    }

    return toUserView(updatedUser);
  }

  // TODO: [OPTIONAL] Cancel old token or request re-login
  async updatePassword(
    userId: string,
    updatePasswordInput: UpdatePasswordInput,
  ): Promise<MessageResponse> {
    const {
      currentPassword,
      confirmPassword,
      password: newPassword,
    } = updatePasswordInput;

    const account = await this.prisma.account.findUnique({
      where: {
        providerId_accountId: {
          providerId: 'credential',
          accountId: userId,
        },
      },
    });

    if (!account || !account.password) {
      throw new BadRequestException();
    }

    const isCurrentPasswordValid = await argon.verify(
      account.password,
      currentPassword,
    );

    if (!isCurrentPasswordValid) {
      throw new UnauthorizedException();
    }

    if (newPassword !== confirmPassword) {
      throw new BadRequestException();
    }

    const hashedPassword = await argon.hash(newPassword);

    // Only return a confirmation, never the Account record (it holds the password hash)
    await this.prisma.account.update({
      where: {
        providerId_accountId: {
          providerId: 'credential',
          accountId: userId,
        },
      },
      data: {
        password: hashedPassword,
      },
    });

    return { message: 'Password updated successfully' };
  }
}
