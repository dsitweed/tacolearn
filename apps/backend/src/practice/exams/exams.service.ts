import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type {
  ExamDetailView,
  ExamSessionResult,
  ExamSubmitInput,
  ExamSubmitResponse,
  ExamSummaryView,
} from '@tacolearn/contracts';
import {
  buildSectionBreakdown,
  round2,
  toExamQuestionView,
  toExamResultItem,
} from 'core/common/presenters/question.presenter';
import { PrismaService } from 'core/prisma/prisma.service';
import {
  Exam,
  JlptLevel,
  Prisma,
  QuestionSection,
  SessionStatus,
  SessionType,
  User,
  UserRole,
} from 'generated/prisma/client';

const JLPT_LEVELS = Object.values(JlptLevel) as string[];

const QUESTION_ORDER: Prisma.QuestionOrderByWithRelationInput[] = [
  { orderInExam: 'asc' },
  { createdAt: 'asc' },
];

@Injectable()
export class ExamsService {
  constructor(private readonly prisma: PrismaService) {}

  async findPublishedExams(
    jlptLevel?: string,
    section?: QuestionSection,
  ): Promise<ExamSummaryView[]> {
    const where: Prisma.ExamWhereInput = { isPublished: true };

    if (jlptLevel && JLPT_LEVELS.includes(jlptLevel)) {
      where.jlptLevel = jlptLevel as JlptLevel;
    }
    if (section) {
      where.questions = { some: { section } };
    }

    const exams = await this.prisma.exam.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        _count: { select: { questions: true } },
        questions: { select: { section: true } },
      },
    });

    return exams.map(({ _count, questions, ...exam }) =>
      this.toSummaryView(exam, _count.questions, [
        ...new Set(questions.map((question) => question.section)),
      ]),
    );
  }

  async findExamById(id: string): Promise<ExamDetailView> {
    const exam = await this.prisma.exam.findUnique({
      where: { id },
      include: { questions: { orderBy: QUESTION_ORDER } },
    });

    if (!exam || !exam.isPublished) {
      throw new NotFoundException('Exam not found');
    }

    const { questions, ...examInfo } = exam;

    return {
      ...this.toSummaryView(examInfo, questions.length, [
        ...new Set(questions.map((question) => question.section)),
      ]),
      questions: questions.map((question) => toExamQuestionView(question)),
    };
  }

  async submitExam(
    examId: string,
    submitExamInput: ExamSubmitInput,
    user: User,
  ): Promise<ExamSubmitResponse> {
    const exam = await this.prisma.exam.findUnique({
      where: { id: examId },
      include: { questions: { orderBy: QUESTION_ORDER } },
    });

    if (!exam || !exam.isPublished) {
      throw new NotFoundException('Exam not found');
    }

    if (exam.questions.length === 0) {
      throw new BadRequestException('Exam has no questions');
    }

    const student = await this.prisma.studentProfile.findUnique({
      where: { userId: user.id },
    });

    if (!student) {
      throw new ForbiddenException('Only student accounts can submit an exam');
    }

    const selectedByQuestionId = new Map(
      submitExamInput.answers.map((answer) => [
        answer.questionId,
        answer.selectedAnswer,
      ]),
    );

    const results = exam.questions.map((question) =>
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
    const score = round2((correctCount / totalQuestions) * 100);
    const timePerQuestion = Math.floor(
      submitExamInput.timeSpent / totalQuestions,
    );
    const completedAt = new Date();

    const session = await this.prisma.$transaction(async (tx) => {
      const created = await tx.practiceSession.create({
        data: {
          studentId: student.id,
          sessionType: SessionType.MOCK_TEST,
          examId: exam.id,
          jlptLevel: exam.jlptLevel,
          totalQuestions,
          questionsCompleted: answeredIds.length,
          correctAnswers: correctCount,
          totalTimeSeconds: submitExamInput.timeSpent,
          status: SessionStatus.COMPLETED,
          startedAt: new Date(
            completedAt.getTime() - submitExamInput.timeSpent * 1000,
          ),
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

      await tx.exam.update({
        where: { id: exam.id },
        data: { totalQuestions },
      });

      return created;
    });

    return {
      sessionId: session.id,
      examId: exam.id,
      examTitle: exam.title,
      jlptLevel: exam.jlptLevel,
      score,
      correctCount,
      totalQuestions,
      answeredCount: answeredIds.length,
      timeSpent: submitExamInput.timeSpent,
      results,
    };
  }

  async findSessionResult(
    sessionId: string,
    user: User,
  ): Promise<ExamSessionResult> {
    const session = await this.prisma.practiceSession.findUnique({
      where: { id: sessionId },
      include: {
        student: true,
        exam: { include: { questions: { orderBy: QUESTION_ORDER } } },
        attempts: true,
      },
    });

    if (!session || !session.exam) {
      throw new NotFoundException('Exam session not found');
    }

    if (user.role !== UserRole.ADMIN && session.student.userId !== user.id) {
      throw new ForbiddenException('You cannot view this exam session');
    }

    const answerByQuestionId = new Map(
      session.attempts.map((attempt) => [
        attempt.questionId,
        attempt.studentAnswerCode,
      ]),
    );

    const results = session.exam.questions.map((question) => {
      const storedAnswer = answerByQuestionId.get(question.id);

      return toExamResultItem(question, storedAnswer ? storedAnswer : null);
    });

    const totalQuestions = results.length;
    const correctCount = results.filter((result) => result.isCorrect).length;
    const answeredCount = results.filter(
      (result) => result.selectedAnswer !== null,
    ).length;

    return {
      sessionId: session.id,
      examId: session.exam.id,
      examTitle: session.exam.title,
      jlptLevel: session.exam.jlptLevel,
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

  private toSummaryView(
    exam: Exam,
    totalQuestions: number,
    sections: QuestionSection[],
  ): ExamSummaryView {
    return {
      id: exam.id,
      title: exam.title,
      description: exam.description,
      jlptLevel: exam.jlptLevel,
      type: exam.type,
      year: exam.year,
      month: exam.month,
      durationMinutes: exam.durationMinutes,
      totalQuestions,
      sections,
      isPublished: exam.isPublished,
      createdById: exam.createdById,
      createdAt: exam.createdAt.toISOString(),
      updatedAt: exam.updatedAt.toISOString(),
    };
  }
}
