import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type {
  ContentBookDetail,
  ContentBooksQuery,
  ContentBookSummary,
  ContentListQuery,
  FlashcardDeckView,
  FlashcardReviewInput,
  FlashcardReviewResponse,
  FlashcardsQuery,
  GrammarListView,
  GrammarPointView,
  LessonDetailView,
  LessonSubmitInput,
  LessonSubmitResponse,
  LessonSummaryView,
  VocabularyListView,
  VocabularyView,
} from '@tacolearn/contracts';
import {
  buildSectionBreakdown,
  round2,
  toExamQuestionView,
  toExamResultItem,
} from 'core/common/presenters/question.presenter';
import { PrismaService } from 'core/prisma/prisma.service';
import {
  ContentBookKind,
  GrammarPoint,
  JlptLevel,
  Prisma,
  SessionStatus,
  SessionType,
  SrsContentType,
  SrsItemOrigin,
  SrsStatus,
  User,
  UserRole,
  Vocabulary,
} from 'generated/prisma/client';

const QUESTION_ORDER: Prisma.QuestionOrderByWithRelationInput[] = [
  { orderInExam: 'asc' },
  { createdAt: 'asc' },
];

type BookRow = {
  bookId: string;
  bookTitle: string;
  bookKind: ContentBookKind;
  jlptLevel: JlptLevel;
  description: string | null;
  counts: {
    lessons: number;
    vocabulary: number;
    grammar: number;
    questions: number;
  };
};

type LessonWithCounts = {
  id: string;
  title: string;
  description: string | null;
  jlptLevel: JlptLevel;
  section: LessonSummaryView['section'];
  difficulty: LessonSummaryView['difficulty'];
  _count: {
    questions: number;
    vocabulary: number;
    grammarPoints: number;
  };
};

@Injectable()
export class ContentService {
  constructor(private readonly prisma: PrismaService) {}

  async findBooks(query: ContentBooksQuery): Promise<ContentBookSummary[]> {
    const where: Prisma.LessonWhereInput = {
      bookId: { not: null },
      bookTitle: { not: null },
      bookKind: query.kind ?? { not: null },
      ...(query.level ? { jlptLevel: query.level } : {}),
    };

    const lessons = await this.prisma.lesson.findMany({
      where,
      select: {
        bookId: true,
        bookTitle: true,
        bookKind: true,
        jlptLevel: true,
        description: true,
        _count: {
          select: { vocabulary: true, grammarPoints: true, questions: true },
        },
      },
      orderBy: [{ jlptLevel: 'asc' }, { bookTitle: 'asc' }],
    });

    return this.aggregateBooks(lessons).map((book) => this.toBookSummary(book));
  }

  async findBookById(bookId: string): Promise<ContentBookDetail> {
    const lessons = await this.prisma.lesson.findMany({
      where: {
        bookId,
        bookTitle: { not: null },
        bookKind: { not: null },
      },
      select: {
        id: true,
        title: true,
        description: true,
        jlptLevel: true,
        section: true,
        difficulty: true,
        bookId: true,
        bookTitle: true,
        bookKind: true,
        _count: {
          select: { vocabulary: true, grammarPoints: true, questions: true },
        },
      },
      orderBy: [{ section: 'asc' }, { title: 'asc' }],
    });

    if (lessons.length === 0) {
      throw new NotFoundException('Book not found');
    }

    const transcriptRows = await this.prisma.$queryRaw<
      Array<{ id: string; hasTranscript: boolean }>
    >`
      SELECT id, ("transcript" IS NOT NULL) AS "hasTranscript"
      FROM lessons
      WHERE "bookId" = ${bookId}
    `;
    const hasTranscriptById = new Map(
      transcriptRows.map((row) => [row.id, row.hasTranscript]),
    );

    const [book] = this.aggregateBooks(lessons);

    if (!book) {
      throw new NotFoundException('Book not found');
    }

    return {
      ...this.toBookSummary(book),
      lessons: lessons.map((lesson) => ({
        ...this.toLessonSummary(lesson),
        hasTranscript: hasTranscriptById.get(lesson.id) ?? false,
      })),
    };
  }

  async findLessonById(lessonId: string): Promise<LessonDetailView> {
    const lesson = await this.prisma.lesson.findUnique({
      where: { id: lessonId },
      include: {
        questions: { orderBy: QUESTION_ORDER },
        vocabulary: { orderBy: { word: 'asc' } },
        grammarPoints: { orderBy: { pattern: 'asc' } },
        _count: {
          select: { questions: true, vocabulary: true, grammarPoints: true },
        },
      },
    });

    if (!lesson) {
      throw new NotFoundException('Lesson not found');
    }

    return {
      ...this.toLessonSummary(lesson),
      hasTranscript: lesson.transcript !== null,
      bookId: lesson.bookId,
      bookTitle: lesson.bookTitle,
      questions: lesson.questions.map((question) =>
        toExamQuestionView(question),
      ),
      vocabulary: lesson.vocabulary.map((item) => this.toVocabularyView(item)),
      grammarPoints: lesson.grammarPoints.map((item) =>
        this.toGrammarView(item),
      ),
    };
  }

  async findVocabulary(query: ContentListQuery): Promise<VocabularyListView> {
    const where: Prisma.VocabularyWhereInput = {
      lessons: { some: this.lessonScope(query) },
      ...(query.search
        ? {
            OR: [
              { word: { contains: query.search, mode: 'insensitive' } },
              { hiragana: { contains: query.search, mode: 'insensitive' } },
              {
                vietnameseMeaning: {
                  contains: query.search,
                  mode: 'insensitive',
                },
              },
            ],
          }
        : {}),
    };
    const skip = (query.page - 1) * query.limit;

    const [items, total] = await this.prisma.$transaction([
      this.prisma.vocabulary.findMany({
        where,
        orderBy: { word: 'asc' },
        skip,
        take: query.limit,
      }),
      this.prisma.vocabulary.count({ where }),
    ]);

    return {
      items: items.map((item) => this.toVocabularyView(item)),
      total,
      page: query.page,
      limit: query.limit,
    };
  }

  async findGrammar(query: ContentListQuery): Promise<GrammarListView> {
    const where: Prisma.GrammarPointWhereInput = {
      lessons: { some: this.lessonScope(query) },
      ...(query.search
        ? {
            OR: [
              { pattern: { contains: query.search, mode: 'insensitive' } },
              {
                vietnameseMeaning: {
                  contains: query.search,
                  mode: 'insensitive',
                },
              },
            ],
          }
        : {}),
    };
    const skip = (query.page - 1) * query.limit;

    const [items, total] = await this.prisma.$transaction([
      this.prisma.grammarPoint.findMany({
        where,
        orderBy: { pattern: 'asc' },
        skip,
        take: query.limit,
      }),
      this.prisma.grammarPoint.count({ where }),
    ]);

    return {
      items: items.map((item) => this.toGrammarView(item)),
      total,
      page: query.page,
      limit: query.limit,
    };
  }

  async findFlashcards(
    query: FlashcardsQuery,
    user: User,
  ): Promise<FlashcardDeckView> {
    const student = await this.requireStudent(user);
    const scope = query.lessonId
      ? { lessons: { some: { id: query.lessonId } } }
      : query.bookId
        ? { lessons: { some: { bookId: query.bookId } } }
        : {};

    if (query.kind === 'GRAMMAR') {
      const where: Prisma.GrammarPointWhereInput = scope;
      const [items, total] = await this.prisma.$transaction([
        this.prisma.grammarPoint.findMany({
          where,
          orderBy: { pattern: 'asc' },
          skip: query.offset,
          take: query.limit,
        }),
        this.prisma.grammarPoint.count({ where }),
      ]);
      const known = await this.findKnownContentIds(
        student.id,
        SrsContentType.GRAMMAR,
        items.map((item) => item.id),
      );

      return {
        cards: items.map((item) => ({
          contentType: 'GRAMMAR',
          contentId: item.id,
          front: item.pattern,
          reading: null,
          back: item.vietnameseMeaning,
          examples: item.exampleSentences,
          known: known.has(item.id),
        })),
        total,
        offset: query.offset,
        limit: query.limit,
      };
    }

    const where: Prisma.VocabularyWhereInput = {
      ...scope,
      ...(query.kind === 'KANJI'
        ? { partOfSpeech: 'kanji' }
        : {
            OR: [{ partOfSpeech: null }, { partOfSpeech: { not: 'kanji' } }],
          }),
    };
    const [items, total] = await this.prisma.$transaction([
      this.prisma.vocabulary.findMany({
        where,
        orderBy: { word: 'asc' },
        skip: query.offset,
        take: query.limit,
      }),
      this.prisma.vocabulary.count({ where }),
    ]);
    const contentType =
      query.kind === 'KANJI' ? SrsContentType.KANJI : SrsContentType.VOCABULARY;
    const known = await this.findKnownContentIds(
      student.id,
      contentType,
      items.map((item) => item.id),
    );

    return {
      cards: items.map((item) => ({
        contentType: query.kind,
        contentId: item.id,
        front: item.word,
        reading: item.hiragana,
        back: item.vietnameseMeaning,
        examples: item.exampleSentences,
        known: known.has(item.id),
      })),
      total,
      offset: query.offset,
      limit: query.limit,
    };
  }

  async reviewFlashcard(
    input: FlashcardReviewInput,
    user: User,
  ): Promise<FlashcardReviewResponse> {
    const student = await this.requireStudent(user);
    const contentType =
      input.contentType === 'GRAMMAR'
        ? SrsContentType.GRAMMAR
        : input.contentType === 'KANJI'
          ? SrsContentType.KANJI
          : SrsContentType.VOCABULARY;

    const exists =
      input.contentType === 'GRAMMAR'
        ? await this.prisma.grammarPoint.findUnique({
            where: { id: input.contentId },
            select: { id: true },
          })
        : await this.prisma.vocabulary.findUnique({
            where: { id: input.contentId },
            select: { id: true },
          });

    if (!exists) {
      throw new NotFoundException('Flashcard content not found');
    }

    const now = new Date();
    const status = input.known ? SrsStatus.GRADUATED : SrsStatus.LEARNING;

    await this.prisma.srsItem.upsert({
      where: {
        studentId_contentType_contentId: {
          studentId: student.id,
          contentType,
          contentId: input.contentId,
        },
      },
      create: {
        studentId: student.id,
        contentType,
        contentId: input.contentId,
        origin: SrsItemOrigin.SAVED,
        status,
        stage: input.known ? 5 : 0,
        reviewCount: 1,
        lastReviewedAt: now,
        nextReviewAt: input.known
          ? null
          : new Date(now.getTime() + 24 * 60 * 60 * 1000),
      },
      update: {
        status,
        stage: input.known ? 5 : 0,
        reviewCount: { increment: 1 },
        lastReviewedAt: now,
        nextReviewAt: input.known
          ? null
          : new Date(now.getTime() + 24 * 60 * 60 * 1000),
      },
    });

    return {
      contentType: input.contentType,
      contentId: input.contentId,
      known: input.known,
    };
  }

  async submitLesson(
    lessonId: string,
    input: LessonSubmitInput,
    user: User,
  ): Promise<LessonSubmitResponse> {
    const lesson = await this.prisma.lesson.findUnique({
      where: { id: lessonId },
      include: {
        questions: { orderBy: QUESTION_ORDER },
        _count: {
          select: { questions: true, vocabulary: true, grammarPoints: true },
        },
      },
    });

    if (!lesson) {
      throw new NotFoundException('Lesson not found');
    }
    if (lesson.questions.length === 0) {
      throw new BadRequestException('Lesson has no questions');
    }

    const student = await this.requireStudent(user);
    const selectedByQuestionId = new Map(
      input.answers.map((answer) => [answer.questionId, answer.selectedAnswer]),
    );
    const results = lesson.questions.map((question) =>
      toExamResultItem(question, selectedByQuestionId.get(question.id) ?? null),
    );

    const totalQuestions = results.length;
    const correctCount = results.filter((result) => result.isCorrect).length;
    const answeredIds = results
      .filter((result) => result.selectedAnswer !== null)
      .map((result) => result.questionId);
    const correctIds = results
      .filter((result) => result.isCorrect)
      .map((result) => result.questionId);
    const completedAt = new Date();
    const startedAt = new Date(completedAt.getTime() - input.timeSpent * 1000);
    const timePerQuestion = Math.floor(input.timeSpent / totalQuestions);

    const session = await this.prisma.$transaction(async (tx) => {
      const created = await tx.practiceSession.create({
        data: {
          studentId: student.id,
          sessionType: SessionType.TARGETED,
          lessonId: lesson.id,
          jlptLevel: lesson.jlptLevel,
          skill: lesson.section,
          totalQuestions,
          questionsCompleted: answeredIds.length,
          correctAnswers: correctCount,
          totalTimeSeconds: input.timeSpent,
          status: SessionStatus.COMPLETED,
          startedAt,
          completedAt,
        },
      });

      await tx.questionAttempt.createMany({
        data: results.map((result) => ({
          studentId: student.id,
          questionId: result.questionId,
          sessionId: created.id,
          studentAnswerCode: result.selectedAnswer ?? '',
          isCorrect: result.isCorrect,
          timeSpentSeconds: timePerQuestion,
        })),
      });

      if (answeredIds.length > 0) {
        await tx.question.updateMany({
          where: { id: { in: answeredIds } },
          data: { attemptCount: { increment: 1 } },
        });
      }
      if (correctIds.length > 0) {
        await tx.question.updateMany({
          where: { id: { in: correctIds } },
          data: { correctCount: { increment: 1 } },
        });
      }

      return created;
    });

    return {
      sessionId: session.id,
      lessonId: lesson.id,
      lessonTitle: lesson.title,
      bookId: lesson.bookId,
      bookTitle: lesson.bookTitle,
      jlptLevel: lesson.jlptLevel,
      score: round2((correctCount / totalQuestions) * 100),
      correctCount,
      totalQuestions,
      answeredCount: answeredIds.length,
      timeSpent: input.timeSpent,
      startedAt: session.startedAt.toISOString(),
      completedAt: session.completedAt
        ? session.completedAt.toISOString()
        : null,
      sections: buildSectionBreakdown(results),
      results,
    };
  }

  async findLessonSessionResult(
    sessionId: string,
    user: User,
  ): Promise<LessonSubmitResponse> {
    const session = await this.prisma.practiceSession.findUnique({
      where: { id: sessionId },
      include: {
        student: true,
        lesson: {
          include: { questions: { orderBy: QUESTION_ORDER } },
        },
        attempts: true,
      },
    });

    if (!session || !session.lesson) {
      throw new NotFoundException('Lesson session not found');
    }
    if (user.role !== UserRole.ADMIN && session.student.userId !== user.id) {
      throw new ForbiddenException('You cannot view this lesson session');
    }

    const answerByQuestionId = new Map(
      session.attempts.map((attempt) => [
        attempt.questionId,
        attempt.studentAnswerCode,
      ]),
    );
    const results = session.lesson.questions.map((question) =>
      toExamResultItem(question, answerByQuestionId.get(question.id) || null),
    );
    const totalQuestions = results.length;
    const correctCount = results.filter((result) => result.isCorrect).length;
    const answeredCount = results.filter(
      (result) => result.selectedAnswer !== null,
    ).length;

    return {
      sessionId: session.id,
      lessonId: session.lesson.id,
      lessonTitle: session.lesson.title,
      bookId: session.lesson.bookId,
      bookTitle: session.lesson.bookTitle,
      jlptLevel: session.lesson.jlptLevel,
      score:
        totalQuestions > 0 ? round2((correctCount / totalQuestions) * 100) : 0,
      correctCount,
      totalQuestions,
      answeredCount,
      timeSpent: session.totalTimeSeconds ?? 0,
      startedAt: session.startedAt.toISOString(),
      completedAt: session.completedAt
        ? session.completedAt.toISOString()
        : null,
      sections: buildSectionBreakdown(results),
      results,
    };
  }

  private lessonScope(query: ContentListQuery): Prisma.LessonWhereInput {
    return {
      bookId: query.bookId,
      ...(query.lessonId ? { id: query.lessonId } : {}),
    };
  }

  private async requireStudent(user: User) {
    const student = await this.prisma.studentProfile.findUnique({
      where: { userId: user.id },
    });

    if (!student) {
      throw new ForbiddenException('Only student accounts can do this');
    }

    return student;
  }

  private async findKnownContentIds(
    studentId: string,
    contentType: SrsContentType,
    contentIds: string[],
  ): Promise<Set<string>> {
    if (contentIds.length === 0) {
      return new Set();
    }

    const items = await this.prisma.srsItem.findMany({
      where: {
        studentId,
        contentType,
        contentId: { in: contentIds },
        status: SrsStatus.GRADUATED,
      },
      select: { contentId: true },
    });

    return new Set(items.map((item) => item.contentId));
  }

  private aggregateBooks(
    lessons: Array<{
      bookId: string | null;
      bookTitle: string | null;
      bookKind: ContentBookKind | null;
      jlptLevel: JlptLevel;
      description: string | null;
      _count: {
        vocabulary: number;
        grammarPoints: number;
        questions: number;
      };
    }>,
  ): BookRow[] {
    const books = new Map<string, BookRow>();

    for (const lesson of lessons) {
      if (!lesson.bookId || !lesson.bookTitle || !lesson.bookKind) {
        continue;
      }

      const book = books.get(lesson.bookId) ?? {
        bookId: lesson.bookId,
        bookTitle: lesson.bookTitle,
        bookKind: lesson.bookKind,
        jlptLevel: lesson.jlptLevel,
        description: lesson.description,
        counts: {
          lessons: 0,
          vocabulary: 0,
          grammar: 0,
          questions: 0,
        },
      };

      book.counts.lessons += 1;
      book.counts.vocabulary += lesson._count.vocabulary;
      book.counts.grammar += lesson._count.grammarPoints;
      book.counts.questions += lesson._count.questions;
      books.set(book.bookId, book);
    }

    return [...books.values()];
  }

  private toBookSummary(book: BookRow): ContentBookSummary {
    return {
      id: book.bookId,
      title: book.bookTitle,
      kind: book.bookKind,
      jlptLevel: book.jlptLevel,
      description: book.description,
      lessonCount: book.counts.lessons,
      vocabularyCount: book.counts.vocabulary,
      grammarPointCount: book.counts.grammar,
      questionCount: book.counts.questions,
    };
  }

  private toLessonSummary(lesson: LessonWithCounts): LessonSummaryView {
    return {
      id: lesson.id,
      title: lesson.title,
      description: lesson.description,
      jlptLevel: lesson.jlptLevel,
      section: lesson.section,
      difficulty: lesson.difficulty,
      questionCount: lesson._count.questions,
      vocabularyCount: lesson._count.vocabulary,
      grammarPointCount: lesson._count.grammarPoints,
      hasTranscript: false,
    };
  }

  private toVocabularyView(item: Vocabulary): VocabularyView {
    return {
      id: item.id,
      word: item.word,
      hiragana: item.hiragana,
      vietnameseMeaning: item.vietnameseMeaning,
      englishMeaning: item.englishMeaning,
      jlptLevel: item.jlptLevel,
      partOfSpeech: item.partOfSpeech,
      exampleSentences: item.exampleSentences,
    };
  }

  private toGrammarView(item: GrammarPoint): GrammarPointView {
    return {
      id: item.id,
      pattern: item.pattern,
      vietnameseMeaning: item.vietnameseMeaning,
      englishMeaning: item.englishMeaning,
      japaneseExplanation: item.japaneseExplanation,
      jlptLevel: item.jlptLevel,
      exampleSentences: item.exampleSentences,
    };
  }
}
