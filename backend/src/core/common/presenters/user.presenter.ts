import type { UserProfileView, UserView } from '@tacolearn/contracts';
import type { User, UserProfile } from 'generated/prisma/client';

type UserWithProfile = User & { profile?: UserProfile | null };

function toIsoString(value: Date): string {
  return value.toISOString();
}

function toNullableIsoString(value: Date | null): string | null {
  return value ? value.toISOString() : null;
}

export function toUserProfileView(profile: UserProfile): UserProfileView {
  return {
    id: profile.id,
    userId: profile.userId,
    firstName: profile.firstName,
    lastName: profile.lastName,
    phone: profile.phone,
    avatar: profile.avatar,
    dateOfBirth: toNullableIsoString(profile.dateOfBirth),
    occupation: profile.occupation,
    workplace: profile.workplace,
    idCardFrontPhoto: profile.idCardFrontPhoto,
    idCardBackPhoto: profile.idCardBackPhoto,
    portraitPhoto: profile.portraitPhoto,
    createdAt: toIsoString(profile.createdAt),
    updatedAt: toIsoString(profile.updatedAt),
  };
}

export function toUserView(user: UserWithProfile): UserView {
  return {
    id: user.id,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
    emailVerifiedAt: toNullableIsoString(user.emailVerifiedAt),
    lastLoginAt: toNullableIsoString(user.lastLoginAt),
    deletedAt: toNullableIsoString(user.deletedAt),
    profile: user.profile ? toUserProfileView(user.profile) : null,
    createdAt: toIsoString(user.createdAt),
    updatedAt: toIsoString(user.updatedAt),
  };
}
