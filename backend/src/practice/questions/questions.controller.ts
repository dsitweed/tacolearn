import {
  Controller,
  Get,
  NotFoundException,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import {
  type QuestionsListQuery,
  questionsListQuerySchema,
  type QuestionsRandomQuery,
  questionsRandomQuerySchema,
  type QuestionsStatsQuery,
  questionsStatsQuerySchema,
  questionStatsViewSchema,
  type QuestionView,
  questionViewSchema,
} from '@tacolearn/contracts';
import { JwtAuthGuard } from 'core/common/guards';
import {
  apiEnvelopeSchema,
  outputSchema,
} from 'core/common/openapi/zod-openapi';
import { ZodValidationPipe } from 'core/common/pipes/zod-validation.pipe';

import { QuestionsService } from './questions.service';

@ApiTags('Questions')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard)
@Controller('questions')
export class QuestionsController {
  constructor(private readonly questionsService: QuestionsService) {}

  @Get()
  @ApiOperation({ summary: 'Get questions by level and section' })
  @ApiResponse({
    status: 200,
    description: 'Questions retrieved',
    schema: apiEnvelopeSchema(outputSchema(questionViewSchema.array())),
  })
  async getQuestions(
    @Query(new ZodValidationPipe(questionsListQuerySchema))
    query: QuestionsListQuery,
  ) {
    return this.questionsService.findManyByLevelAndSection(
      query.level,
      query.section,
      query.limit,
    );
  }

  @Get('random')
  @ApiOperation({ summary: 'Get random questions by level and section' })
  @ApiResponse({
    status: 200,
    description: 'Random questions retrieved',
    schema: apiEnvelopeSchema(outputSchema(questionViewSchema.array())),
  })
  async getRandomQuestions(
    @Query(new ZodValidationPipe(questionsRandomQuerySchema))
    query: QuestionsRandomQuery,
  ) {
    return this.questionsService.findRandomByLevelAndSection(
      query.level,
      query.section,
      query.count,
    );
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get question statistics' })
  @ApiResponse({
    status: 200,
    description: 'Stats retrieved',
    schema: apiEnvelopeSchema(outputSchema(questionStatsViewSchema)),
  })
  async getStats(
    @Query(new ZodValidationPipe(questionsStatsQuerySchema))
    query: QuestionsStatsQuery,
  ) {
    return this.questionsService.getStats(query.level);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get question by ID' })
  @ApiResponse({
    status: 200,
    description: 'Question retrieved',
    schema: apiEnvelopeSchema(outputSchema(questionViewSchema)),
  })
  async getQuestion(@Param('id') id: string): Promise<QuestionView> {
    const question = await this.questionsService.findOne(id);
    if (!question) {
      throw new NotFoundException('Question not found');
    }
    return question;
  }
}
