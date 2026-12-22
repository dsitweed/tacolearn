import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService, JwtSignOptions } from '@nestjs/jwt';
import type {
  LoginInput,
  RegisterInput,
  RequestEmailInput,
  ResetPasswordInput,
  VerifyEmailInput,
} from '@tacolearn/contracts';
import * as argon from 'argon2';
import { EmailService } from 'communication/email/email.service';
import { toUserView } from 'core/common/presenters/user.presenter';
import { PrismaService } from 'core/prisma/prisma.service';
import { createHash, randomUUID } from 'crypto';
import { User, UserRole } from 'generated/prisma/client';
import { TransactionClient } from 'generated/prisma/internal/prismaNamespace';
import { ACTIVE_USER_WHERE } from 'identify/users/users.constants';

import { JwtPayload } from './strategies';
import {
  VerificationIdentifier,
  VerificationIdentifierType,
} from './verification-identifier';

export enum AUTH_TOKEN_TYPE {
  ACCESS = 'access',
  REFRESH = 'refresh',
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
    private readonly emailService: EmailService,
  ) {}

  async login(user: User) {
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    const { accessToken, refreshToken, refreshTokenId } =
      await this.getAuthTokens(payload);

    await this.createSession(user.id, refreshTokenId);

    const safeUser = await this.validateJwtUser(user.id);
    if (!safeUser) {
      throw new UnauthorizedException();
    }

    return {
      accessToken,
      refreshToken,
      user: toUserView(safeUser),
    };
  }

  async register(registerInput: RegisterInput) {
    const { email, password, role, ...userProfile } = registerInput;

    const existingUser = await this.prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new ConflictException('Email already exists');
    }

    const hashedPassword = await argon.hash(password);

    const newUser = await this.prisma.user.create({
      data: {
        email,
        role,
        profile: {
          create: {
            ...userProfile,
            dateOfBirth: new Date(userProfile.dateOfBirth),
          },
        },
        studentProfile: role === UserRole.STUDENT ? { create: {} } : undefined,
        teacherProfile: role === UserRole.TEACHER ? { create: {} } : undefined,
      },
      include: { profile: true },
    });

    await this.prisma.account.create({
      data: {
        userId: newUser.id,
        providerId: 'credential',
        accountId: newUser.id,
        password: hashedPassword,
      },
    });

    const verification = await this.createVerification(
      VerificationIdentifier.create(
        VerificationIdentifierType.VERIFY,
        newUser.email,
      ),
    );
    // FIXME: Need to implement actual email sending logic for production environment
    const developmentToken = await this.emailService.sendVerificationEmail(
      newUser.email,
      verification.token,
    );

    return {
      user: toUserView(newUser),
      ...(developmentToken
        ? { developmentToken: verification.token }
        : undefined),
    };
  }

  async requestEmailVerification(requestEmailInput: RequestEmailInput) {
    const { email } = requestEmailInput;

    const user = await this.prisma.user.findUnique({ where: { email } });
    const replyMessage =
      'If the account exists, a verification email has been sent. Please check your inbox';

    if (!user || user.emailVerifiedAt || !user.isActive || user.deletedAt) {
      return {
        message: replyMessage,
      };
    }

    const verification = await this.createVerification(
      VerificationIdentifier.create(VerificationIdentifierType.VERIFY, email),
    );
    const developmentToken = await this.emailService.sendVerificationEmail(
      email,
      verification.token,
    );

    return {
      message: replyMessage,
      ...(developmentToken
        ? { developmentToken: verification.token }
        : undefined),
    };
  }

  async verifyEmail(verifyEmailInput: VerifyEmailInput) {
    const { token } = verifyEmailInput;

    await this.prisma.$transaction(async (transactionClient) => {
      const verification = await this.consumeVerificationToken(
        token,
        VerificationIdentifierType.VERIFY,
        transactionClient,
      );
      const { email } = VerificationIdentifier.parse(verification.identifier);

      await transactionClient.user.update({
        where: { email },
        data: { emailVerifiedAt: new Date() },
      });
    });

    return { message: 'Email verified successfully' };
  }

  async requestPasswordReset(requestEmailInput: RequestEmailInput) {
    const { email } = requestEmailInput;

    const replyMessage =
      'If the account exists, a reset email was sent. Please check your inbox.';
    const user = await this.prisma.user.findUnique({
      where: { email, ...ACTIVE_USER_WHERE },
    });

    if (!user) {
      return { message: replyMessage };
    }

    const verification = await this.createVerification(
      VerificationIdentifier.create(VerificationIdentifierType.RESET, email),
    );
    const developmentToken = await this.emailService.sendPasswordResetEmail(
      email,
      verification.token,
    );

    return {
      message: replyMessage,
      ...(developmentToken
        ? { developmentToken: verification.token }
        : undefined),
    };
  }

  async resetPassword({ token, password }: ResetPasswordInput) {
    const hashedPassword = await argon.hash(password);

    await this.prisma.$transaction(async (transactionClient) => {
      const verification = await this.consumeVerificationToken(
        token,
        VerificationIdentifierType.RESET,
        transactionClient,
      );

      const { email } = VerificationIdentifier.parse(verification.identifier);

      const user = await transactionClient.user.findUnique({
        where: { email, ...ACTIVE_USER_WHERE },
      });

      if (!user) {
        throw new UnauthorizedException('Invalid password reset token');
      }

      const account = await transactionClient.account.findUnique({
        where: {
          providerId_accountId: {
            providerId: 'credential',
            accountId: user.id,
          },
        },
      });

      if (!account) {
        throw new UnauthorizedException('Credential account not found');
      }

      await transactionClient.account.update({
        where: { id: account.id },
        data: { password: hashedPassword },
      });

      await transactionClient.account.deleteMany({
        where: { userId: user.id },
      });
    });

    return { message: 'Password reset successfully' };
  }

  async refresh(user: User & { refreshTokenId?: string }) {
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    if (!user.refreshTokenId) {
      throw new UnauthorizedException('Invalid refresh session');
    }

    await this.revokeSession(user.refreshTokenId);

    const { accessToken, refreshToken, refreshTokenId } =
      await this.getAuthTokens(payload);
    await this.createSession(user.id, refreshTokenId);

    return { accessToken, refreshToken };
  }

  async validateLocalUser({
    email,
    password,
  }: LoginInput): Promise<User | null> {
    const user = await this.prisma.user.findUnique({
      where: {
        email,
      },
      include: {
        accounts: {
          where: {
            providerId: 'credential',
          },
        },
      },
    });

    if (!user || user.accounts.length !== 1 || !user.accounts[0].password) {
      return null;
    }

    if (await argon.verify(user.accounts[0].password, password)) {
      return user;
    }

    return null;
  }

  async logout(userId: string, refreshTokenId?: string) {
    if (refreshTokenId) {
      await this.revokeSession(refreshTokenId);
      return;
    }

    await this.prisma.session.deleteMany({ where: { userId } });
  }

  async validateJwtUser(userId: string): Promise<User | null> {
    const user = await this.prisma.user.findUnique({
      where: {
        id: userId,
        ...ACTIVE_USER_WHERE,
      },
      include: { profile: true },
    });

    return user;
  }

  async validateRefreshSession(userId: string, refreshTokenId: string) {
    const session = await this.prisma.session.findFirst({
      where: {
        id: refreshTokenId,
        userId,
        expiresAt: { gt: new Date() },
        token: this.hashSessionToken(refreshTokenId),
        user: {
          ...ACTIVE_USER_WHERE,
        },
      },
      include: { user: true },
    });

    return session?.user ? session.user : null;
  }

  async validateOrRegisterGoogleUser(
    googleId: string,
    email: string,
    displayName: string,
    photoUrl?: string,
  ): Promise<User | null> {
    const existingAccount = await this.prisma.account.findUnique({
      where: {
        providerId_accountId: {
          providerId: 'google',
          accountId: googleId,
        },
      },
      include: { user: { include: { profile: true } } },
    });

    if (existingAccount?.user) {
      const user = existingAccount.user;
      if (!user.isActive || user.deletedAt) {
        return null;
      }

      return user;
    }

    const existingUser = await this.prisma.user.findUnique({
      where: { email },
      include: { profile: true },
    });

    if (existingUser) {
      await this.prisma.account.create({
        data: {
          userId: existingUser.id,
          providerId: 'google',
          accountId: googleId,
        },
      });

      return existingUser;
    }

    const firstName = displayName?.split(' ')[0] || '';
    const lastName = displayName?.split(' ').slice(1).join(' ') || '';

    const newUser = await this.prisma.user.create({
      data: {
        email,
        role: 'STUDENT',
        profile: {
          create: {
            firstName,
            lastName,
            phone: null,
            avatar: photoUrl || null,
          },
        },
      },
    });

    await this.prisma.account.create({
      data: {
        userId: newUser.id,
        providerId: 'google',
        accountId: googleId,
      },
    });

    return newUser;
  }

  async googleLogin(user: User) {
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    const { accessToken, refreshToken, refreshTokenId } =
      await this.getAuthTokens(payload);

    await this.createSession(user.id, refreshTokenId);

    return { accessToken, refreshToken, user };
  }

  private async createSession(userId: string, refreshTokenId: string) {
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await this.prisma.session.create({
      data: {
        id: refreshTokenId,
        userId,
        token: this.hashSessionToken(refreshTokenId),
        expiresAt,
      },
    });
  }

  private async revokeSession(refreshTokenId: string) {
    await this.prisma.session.deleteMany({ where: { id: refreshTokenId } });
  }

  private hashSessionToken(value: string) {
    return createHash('sha256').update(value).digest('hex');
  }

  private async createVerification(identifier: string) {
    const token = randomUUID();
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000);

    await this.prisma.verification.deleteMany({ where: { identifier } });
    await this.prisma.verification.create({
      data: {
        identifier,
        value: this.hashSessionToken(token),
        expiresAt,
      },
    });

    return { token };
  }

  private async consumeVerificationToken(
    token: string,
    type: VerificationIdentifierType,
    prisma: TransactionClient,
  ) {
    const verification = await prisma.verification.findFirst({
      where: {
        identifier: { startsWith: VerificationIdentifier.prefix(type) },
        value: this.hashSessionToken(token),
        expiresAt: { gt: new Date() },
      },
    });

    if (!verification) {
      throw new UnauthorizedException('Invalid or expired token');
    }

    await prisma.verification.delete({ where: { id: verification.id } });
    return verification;
  }

  private async getAuthTokens(payload: JwtPayload) {
    const refreshTokenId = randomUUID();
    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: this.config.get('JWT_SECRET'),
        expiresIn: this.config.get(
          'JWT_EXPIRES_IN',
          '15m',
        ) as JwtSignOptions['expiresIn'],
      }),
      this.jwtService.signAsync(
        { ...payload, type: AUTH_TOKEN_TYPE.REFRESH },
        {
          secret: this.config.get('JWT_REFRESH_SECRET'),
          expiresIn: this.config.get(
            'JWT_REFRESH_EXPIRES_IN',
            '7d',
          ) as JwtSignOptions['expiresIn'],
          jwtid: refreshTokenId,
        },
      ),
    ]);

    return {
      accessToken,
      refreshToken,
      refreshTokenId,
    };
  }
}
