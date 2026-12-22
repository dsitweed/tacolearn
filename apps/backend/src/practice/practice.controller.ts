import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import {
  type CreatePracticeSessionInput,
  createPracticeSessionInputSchema,
  practiceSessionDetailViewSchema,
  practiceSessionResultSchema,
  type PracticeSessionView,
  practiceSessionViewSchema,
  type SubmitPracticeAnswerInput,
  submitPracticeAnswerInputSchema,
  submitPracticeAnswerResponseSchema,
} from '@tacolearn/contracts';
import { CurrentUser } from 'core/common/decorators';
import { JwtAuthGuard } from 'core/common/guards';
import {
  apiEnvelopeSchema,
  inputSchema,
  outputSchema,
} from 'core/common/openapi/zod-openapi';
import { ZodValidationPipe } from 'core/common/pipes/zod-validation.pipe';
import type { User } from 'generated/prisma/client';

import { PracticeService } from './practice.service';

@ApiTags('Practice')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard)
@Controller('practice')
export class PracticeController {
  constructor(private readonly practiceService: PracticeService) {}

  @Post('sessions')
  @ApiOperation({ summary: 'Create a new practice session' })
  @ApiBody({ schema: inputSchema(createPracticeSessionInputSchema) })
  @ApiResponse({
    status: 201,
    description: 'Practice session created',
    schema: apiEnvelopeSchema(outputSchema(practiceSessionViewSchema)),
  })
  async createSession(
    @Body(new ZodValidationPipe(createPracticeSessionInputSchema))
    createPracticeSessionInput: CreatePracticeSessionInput,
    @CurrentUser() user: User,
  ): Promise<PracticeSessionView> {
    return this.practiceService.createSession(
      user.id,
      createPracticeSessionInput,
    );
  }

  @Get('sessions/:id')
  @ApiOperation({ summary: 'Get practice session by ID' })
  @ApiResponse({
    status: 200,
    description: 'Session retrieved',
    schema: apiEnvelopeSchema(outputSchema(practiceSessionDetailViewSchema)),
  })
  async getSession(@Param('id') id: string, @CurrentUser() user: User) {
    return this.practiceService.findSession(id, user.id);
  }

  @Post('sessions/:id/answers')
  @ApiOperation({ summary: 'Submit an answer for a question' })
  @ApiBody({ schema: inputSchema(submitPracticeAnswerInputSchema) })
  @ApiResponse({
    status: 201,
    description: 'Answer submitted',
    schema: apiEnvelopeSchema(outputSchema(submitPracticeAnswerResponseSchema)),
  })
  async submitAnswer(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(submitPracticeAnswerInputSchema))
    submitPracticeAnswerInput: SubmitPracticeAnswerInput,
    @CurrentUser() user: User,
  ) {
    return this.practiceService.submitAnswer(
      id,
      user.id,
      submitPracticeAnswerInput,
    );
  }

  @Post('sessions/:id/complete')
  @ApiOperation({ summary: 'Complete a practice session' })
  @ApiResponse({
    status: 201,
    description: 'Session completed',
    schema: apiEnvelopeSchema(outputSchema(practiceSessionViewSchema)),
  })
  async completeSession(@Param('id') id: string, @CurrentUser() user: User) {
    return this.practiceService.completeSession(id, user.id);
  }

  @Get('sessions/:id/results')
  @ApiOperation({ summary: 'Get practice session results' })
  @ApiResponse({
    status: 200,
    description: 'Results retrieved',
    schema: apiEnvelopeSchema(outputSchema(practiceSessionResultSchema)),
  })
  async getResults(@Param('id') id: string, @CurrentUser() user: User) {
    return this.practiceService.getSessionResults(id, user.id);
  }
}
