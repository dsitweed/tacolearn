import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import type {
  MessageResponse,
  UpdatePasswordInput,
  UpdateProfileInput,
  UserView,
} from '@tacolearn/contracts';
import {
  updatePasswordInputSchema,
  updateProfileInputSchema,
  userViewSchema,
} from '@tacolearn/contracts';
import { CurrentUser, Roles } from 'core/common/decorators';
import { JwtAuthGuard, RolesGuard } from 'core/common/guards';
import {
  apiEnvelopeSchema,
  inputSchema,
  outputSchema,
} from 'core/common/openapi/zod-openapi';
import { ZodValidationPipe } from 'core/common/pipes/zod-validation.pipe';
import { toUserView } from 'core/common/presenters/user.presenter';
import { type User, UserRole } from 'generated/prisma/client';

import { UsersService } from './users.service';

@ApiTags('Users')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // @UseGuards(JwtAuthGuard) // similar
  // @UseGuards(AuthGuard('jwt')) // similar
  @Get('me')
  @ApiOperation({ summary: 'Get current user profile' })
  @ApiResponse({
    status: 200,
    description: 'User profile retrieved',
    schema: apiEnvelopeSchema(outputSchema(userViewSchema)),
  })
  getCurrentUser(@CurrentUser() user: User): UserView {
    return toUserView(user);
  }

  @Get(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Get user profile by ID' })
  @ApiResponse({
    status: 200,
    description: 'User profile retrieved',
    schema: apiEnvelopeSchema(outputSchema(userViewSchema)),
  })
  getUserById(@CurrentUser() currentUser: User, @Param('id') id: string) {
    return this.usersService.findOne(currentUser, id);
  }

  @Patch('me')
  @ApiOperation({ summary: 'Update current user profile' })
  @ApiBody({ schema: inputSchema(updateProfileInputSchema) })
  @ApiResponse({
    status: 200,
    description: 'Profile updated successfully',
    schema: apiEnvelopeSchema(outputSchema(userViewSchema)),
  })
  update(
    @CurrentUser() currentUser: User,
    @Body(new ZodValidationPipe(updateProfileInputSchema))
    updateProfileInput: UpdateProfileInput,
  ) {
    return this.usersService.updateUserProfile(
      currentUser.id,
      updateProfileInput,
    );
  }

  @Post('me/change-password')
  @ApiOperation({ summary: 'Change user password' })
  @ApiBody({ schema: inputSchema(updatePasswordInputSchema) })
  @ApiResponse({
    status: 200,
    description: 'Password changed successfully',
  })
  @ApiResponse({ status: 400, description: 'Invalid current password' })
  changePassword(
    @CurrentUser() currentUser: User,
    @Body(new ZodValidationPipe(updatePasswordInputSchema))
    updatePasswordInput: UpdatePasswordInput,
  ): Promise<MessageResponse> {
    return this.usersService.updatePassword(
      currentUser.id,
      updatePasswordInput,
    );
  }
}
