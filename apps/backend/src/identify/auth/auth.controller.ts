import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import {
  authMessageResponseSchema,
  loginInputSchema,
  loginResponseSchema,
  type RegisterInput,
  registerInputSchema,
  registerResponseSchema,
  type RequestEmailInput,
  requestEmailInputSchema,
  type ResetPasswordInput,
  resetPasswordInputSchema,
  type VerifyEmailInput,
  verifyEmailInputSchema,
} from '@tacolearn/contracts';
import { CurrentUser, Public } from 'core/common/decorators';
import {
  GoogleAuthGuard,
  JwtAuthGuard,
  JwtRefreshGuard,
  LocalAuthGuard,
} from 'core/common/guards';
import {
  apiEnvelopeSchema,
  inputSchema,
  outputSchema,
} from 'core/common/openapi/zod-openapi';
import { ZodValidationPipe } from 'core/common/pipes/zod-validation.pipe';
import type { Request, Response } from 'express';
import type { User } from 'generated/prisma/client';

import { AuthService } from './auth.service';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  private readonly isProduction: boolean;

  constructor(
    private readonly authService: AuthService,
    private readonly config: ConfigService,
  ) {
    this.isProduction = this.config.get('NODE_ENV') === 'production';
  }

  private cookieOptions(maxAge?: number) {
    return {
      httpOnly: true,
      secure: this.isProduction,
      sameSite: 'lax' as const,
      ...(maxAge !== undefined && { maxAge }),
    };
  }

  @Public()
  @Get('google')
  @UseGuards(GoogleAuthGuard)
  @ApiOperation({ summary: 'Initiate Google OAuth login' })
  initiateGoogleLogin() {
    return;
  }

  @Public()
  @Get('google/callback')
  @UseGuards(GoogleAuthGuard)
  @ApiOperation({ summary: 'Google OAuth callback' })
  async googleCallback(@Req() req: Request, @Res() res: Response) {
    const user = req.user as User;

    const { accessToken, refreshToken } =
      await this.authService.googleLogin(user);

    res.cookie('accessToken', accessToken, this.cookieOptions(15 * 60 * 1000));

    res.cookie(
      'refreshToken',
      refreshToken,
      this.cookieOptions(7 * 24 * 60 * 60 * 1000),
    );

    return res.redirect(
      `${this.config.getOrThrow<string>('FRONTEND_URL')}/dashboard`,
    );
  }

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @UseGuards(LocalAuthGuard)
  @ApiOperation({ summary: 'User login' })
  @ApiBody({ schema: inputSchema(loginInputSchema) })
  @ApiResponse({
    status: 200,
    description: 'Login successful',
    schema: apiEnvelopeSchema(outputSchema(loginResponseSchema)),
  })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  async login(
    @CurrentUser() user: User,
    @Res({ passthrough: true }) res: Response,
  ) {
    const {
      accessToken,
      refreshToken,
      user: returnUser,
    } = await this.authService.login(user);

    res.cookie('accessToken', accessToken, this.cookieOptions(15 * 60 * 1000));

    res.cookie(
      'refreshToken',
      refreshToken,
      this.cookieOptions(7 * 24 * 60 * 60 * 1000),
    );

    return { user: returnUser };
  }

  @Public()
  @Post('register')
  @ApiOperation({ summary: 'User registration' })
  @ApiBody({ schema: inputSchema(registerInputSchema) })
  @ApiResponse({
    status: 201,
    description: 'Registration successful',
    schema: apiEnvelopeSchema(outputSchema(registerResponseSchema)),
  })
  @ApiResponse({ status: 400, description: 'Invalid input' })
  register(
    @Body(new ZodValidationPipe(registerInputSchema))
    registerInput: RegisterInput,
  ) {
    return this.authService.register(registerInput);
  }

  @Public()
  @Post('verify-email/request')
  @ApiBody({ schema: inputSchema(requestEmailInputSchema) })
  @ApiResponse({
    status: 201,
    schema: apiEnvelopeSchema(outputSchema(authMessageResponseSchema)),
  })
  requestEmailVerification(
    @Body(new ZodValidationPipe(requestEmailInputSchema))
    requestEmailInput: RequestEmailInput,
  ) {
    return this.authService.requestEmailVerification(requestEmailInput);
  }

  @Public()
  @Post('verify-email')
  @ApiBody({ schema: inputSchema(verifyEmailInputSchema) })
  @ApiResponse({
    status: 201,
    schema: apiEnvelopeSchema(outputSchema(authMessageResponseSchema)),
  })
  verifyEmail(
    @Body(new ZodValidationPipe(verifyEmailInputSchema))
    verifyEmailInput: VerifyEmailInput,
  ) {
    return this.authService.verifyEmail(verifyEmailInput);
  }

  @Public()
  @Post('password/forgot')
  @ApiBody({ schema: inputSchema(requestEmailInputSchema) })
  @ApiResponse({
    status: 201,
    schema: apiEnvelopeSchema(outputSchema(authMessageResponseSchema)),
  })
  requestPasswordReset(
    @Body(new ZodValidationPipe(requestEmailInputSchema))
    requestEmailInput: RequestEmailInput,
  ) {
    return this.authService.requestPasswordReset(requestEmailInput);
  }

  @Public()
  @Post('password/reset')
  @ApiBody({ schema: inputSchema(resetPasswordInputSchema) })
  @ApiResponse({
    status: 201,
    schema: apiEnvelopeSchema(outputSchema(authMessageResponseSchema)),
  })
  resetPassword(
    @Body(new ZodValidationPipe(resetPasswordInputSchema))
    resetPasswordInput: ResetPasswordInput,
  ) {
    return this.authService.resetPassword(resetPasswordInput);
  }

  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtRefreshGuard)
  @ApiOperation({ summary: 'Refresh access token' })
  @ApiResponse({
    status: 200,
    description: 'Token refreshed successfully',
    schema: apiEnvelopeSchema(outputSchema(authMessageResponseSchema)),
  })
  @ApiResponse({ status: 401, description: 'Invalid refresh token' })
  async refresh(
    @CurrentUser() user: User,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { accessToken, refreshToken } = await this.authService.refresh(user);

    res.cookie('accessToken', accessToken, this.cookieOptions(15 * 60 * 1000));

    res.cookie(
      'refreshToken',
      refreshToken,
      this.cookieOptions(7 * 24 * 60 * 60 * 1000),
    );

    return { message: 'Token refreshed successfully' };
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'User logout' })
  @ApiResponse({
    status: 200,
    description: 'Logout successful',
    schema: apiEnvelopeSchema(outputSchema(authMessageResponseSchema)),
  })
  async logout(
    @CurrentUser() user: User,
    @Res({ passthrough: true }) res: Response,
  ) {
    await this.authService.logout(user.id);

    res.clearCookie('accessToken', this.cookieOptions());

    res.clearCookie('refreshToken', this.cookieOptions());

    return { message: 'Logout successful' };
  }
}
