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
  contentBookDetailSchema,
  type ContentBooksQuery,
  contentBooksQuerySchema,
  contentBookSummarySchema,
  type ContentListQuery,
  contentListQuerySchema,
  flashcardDeckViewSchema,
  type FlashcardReviewInput,
  flashcardReviewInputSchema,
  flashcardReviewResponseSchema,
  type FlashcardsQuery,
  flashcardsQuerySchema,
  grammarListViewSchema,
  lessonDetailViewSchema,
  type LessonSubmitInput,
  lessonSubmitInputSchema,
  lessonSubmitResponseSchema,
  vocabularyListViewSchema,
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

import { ContentService } from './content.service';

@ApiTags('Content')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard)
@Controller('content')
export class ContentController {
  constructor(private readonly contentService: ContentService) {}

  @Get('books')
  @ApiOperation({ summary: 'List content books built from lessons' })
  @ApiResponse({
    status: 200,
    description: 'Books retrieved',
    schema: apiEnvelopeSchema(outputSchema(contentBookSummarySchema.array())),
  })
  async getBooks(
    @Query(new ZodValidationPipe(contentBooksQuerySchema))
    query: ContentBooksQuery,
  ) {
    return this.contentService.findBooks(query);
  }

  @Get('books/:bookId')
  @ApiOperation({ summary: 'Get a book with its lessons' })
  @ApiResponse({
    status: 200,
    description: 'Book retrieved',
    schema: apiEnvelopeSchema(outputSchema(contentBookDetailSchema)),
  })
  async getBook(@Param('bookId') bookId: string) {
    return this.contentService.findBookById(bookId);
  }

  @Get('vocabulary')
  @ApiOperation({ summary: 'List vocabulary in a book or lesson' })
  @ApiResponse({
    status: 200,
    description: 'Vocabulary retrieved',
    schema: apiEnvelopeSchema(outputSchema(vocabularyListViewSchema)),
  })
  async getVocabulary(
    @Query(new ZodValidationPipe(contentListQuerySchema))
    query: ContentListQuery,
  ) {
    return this.contentService.findVocabulary(query);
  }

  @Get('grammar')
  @ApiOperation({ summary: 'List grammar points in a book or lesson' })
  @ApiResponse({
    status: 200,
    description: 'Grammar points retrieved',
    schema: apiEnvelopeSchema(outputSchema(grammarListViewSchema)),
  })
  async getGrammar(
    @Query(new ZodValidationPipe(contentListQuerySchema))
    query: ContentListQuery,
  ) {
    return this.contentService.findGrammar(query);
  }

  @Get('flashcards')
  @ApiOperation({ summary: 'Get a flashcard deck from a book or lesson' })
  @ApiResponse({
    status: 200,
    description: 'Flashcards retrieved',
    schema: apiEnvelopeSchema(outputSchema(flashcardDeckViewSchema)),
  })
  async getFlashcards(
    @Query(new ZodValidationPipe(flashcardsQuerySchema))
    query: FlashcardsQuery,
    @CurrentUser() user: User,
  ) {
    return this.contentService.findFlashcards(query, user);
  }

  @Post('flashcards/review')
  @ApiOperation({ summary: 'Record whether a flashcard is known' })
  @ApiBody({ schema: inputSchema(flashcardReviewInputSchema) })
  @ApiResponse({
    status: 201,
    description: 'Flashcard review recorded',
    schema: apiEnvelopeSchema(outputSchema(flashcardReviewResponseSchema)),
  })
  async reviewFlashcard(
    @Body(new ZodValidationPipe(flashcardReviewInputSchema))
    input: FlashcardReviewInput,
    @CurrentUser() user: User,
  ) {
    return this.contentService.reviewFlashcard(input, user);
  }

  @Get('lessons/sessions/:sessionId')
  @ApiOperation({ summary: 'Get the result of a submitted lesson session' })
  @ApiResponse({
    status: 200,
    description: 'Lesson session result retrieved',
    schema: apiEnvelopeSchema(outputSchema(lessonSubmitResponseSchema)),
  })
  async getLessonSessionResult(
    @Param('sessionId') sessionId: string,
    @CurrentUser() user: User,
  ) {
    return this.contentService.findLessonSessionResult(sessionId, user);
  }

  @Get('lessons/:lessonId')
  @ApiOperation({
    summary: 'Get a lesson with questions, vocabulary, and grammar',
  })
  @ApiResponse({
    status: 200,
    description: 'Lesson retrieved',
    schema: apiEnvelopeSchema(outputSchema(lessonDetailViewSchema)),
  })
  async getLesson(@Param('lessonId') lessonId: string) {
    return this.contentService.findLessonById(lessonId);
  }

  @Post('lessons/:lessonId/submit')
  @ApiOperation({ summary: 'Submit lesson answers' })
  @ApiBody({ schema: inputSchema(lessonSubmitInputSchema) })
  @ApiResponse({
    status: 201,
    description: 'Lesson submitted successfully',
    schema: apiEnvelopeSchema(outputSchema(lessonSubmitResponseSchema)),
  })
  async submitLesson(
    @Param('lessonId') lessonId: string,
    @Body(new ZodValidationPipe(lessonSubmitInputSchema))
    input: LessonSubmitInput,
    @CurrentUser() user: User,
  ) {
    return this.contentService.submitLesson(lessonId, input, user);
  }
}
