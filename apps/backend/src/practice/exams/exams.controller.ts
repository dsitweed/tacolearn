import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import {
  examDetailViewSchema,
  examSessionResultSchema,
  type ExamsListQuery,
  examsListQuerySchema,
  type ExamSubmitInput,
  examSubmitInputSchema,
  examSubmitResponseSchema,
  examSummaryViewSchema,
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

import { ExamsService } from './exams.service';

@ApiTags('Exams')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard)
@Controller('exams')
export class ExamsController {
  constructor(private readonly examsService: ExamsService) {}

  @Get()
  @ApiOperation({ summary: 'List published exams' })
  @ApiResponse({
    status: 200,
    description: 'Exams retrieved',
    schema: apiEnvelopeSchema(outputSchema(examSummaryViewSchema.array())),
  })
  async getExams(
    @Query(new ZodValidationPipe(examsListQuerySchema))
    query: ExamsListQuery,
  ) {
    return this.examsService.findPublishedExams(query.level, query.section);
  }

  @Get('sessions/:sessionId')
  @ApiOperation({ summary: 'Get the result of a submitted exam session' })
  @ApiResponse({
    status: 200,
    description: 'Exam session result retrieved',
    schema: apiEnvelopeSchema(outputSchema(examSessionResultSchema)),
  })
  async getSessionResult(
    @Param('sessionId') sessionId: string,
    @CurrentUser() user: User,
  ) {
    return this.examsService.findSessionResult(sessionId, user);
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get an exam with its questions (answers excluded)',
  })
  @ApiResponse({
    status: 200,
    description: 'Exam retrieved',
    schema: apiEnvelopeSchema(outputSchema(examDetailViewSchema)),
  })
  async getExamById(@Param('id') id: string) {
    return this.examsService.findExamById(id);
  }

  @Post(':id/submit')
  @ApiOperation({ summary: 'Submit exam answers' })
  @ApiBody({ schema: inputSchema(examSubmitInputSchema) })
  @ApiResponse({
    status: 200,
    description: 'Exam submitted successfully',
    schema: apiEnvelopeSchema(outputSchema(examSubmitResponseSchema)),
  })
  async submitExam(
    @Param('id') id: string,
    @Body(new ZodValidationPipe(examSubmitInputSchema))
    submitExamInput: ExamSubmitInput,
    @CurrentUser() user: User,
  ) {
    return this.examsService.submitExam(id, submitExamInput, user);
  }
}
