import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type {
  CreatePracticeSessionInput,
  PracticeSessionDetailView,
  PracticeSessionResult,
  PracticeSessionView,
  QuestionAttemptView,
  SubmitPracticeAnswerInput,
  SubmitPracticeAnswerResponse,
} from '@tacolearn/contracts';
import { toQuestionView } from 'core/common/presenters/question.presenter';
import { PrismaService } from 'core/prisma/prisma.service';
import { randomUUID } from 'crypto';
import type {
  PracticeSession,
  QuestionAttempt,
  StudentProfile,
} from 'generated/prisma/client';

@Injectable()
export class PracticeService {
  constructor(private prisma: PrismaService) {}

  async createSession(
    userId: string,
    input: CreatePracticeSessionInput,
  ): Promise<PracticeSessionView> {
    const student = await this.requireStudent(userId);
    const questionIds = input.questionIds ?? [];

    const session = await this.prisma.practiceSession.create({
      data: {
        id: randomUUID(),
        studentId: student.id,
        sessionType: input.sessionType,
        examId: input.examId ?? null,
        jlptLevel: input.jlptLevel ?? null,
        skill: input.skill ?? null,
        totalQuestions: input.totalQuestions,
        questionsCompleted: 0,
        correctAnswers: 0,
        status: 'IN_PROGRESS',
        startedAt: new Date(),
      },
    });

    if (questionIds.length > 0) {
      await this.prisma.questionAttempt.createMany({
        data: questionIds.map((questionId) => ({
          id: randomUUID(),
          studentId: student.id,
          questionId,
          sessionId: session.id,
          studentAnswerCode: '',
          isCorrect: false,
          timeSpentSeconds: 0,
        })),
      });
    }

    return this.toSessionView(session);
  }

  async findSession(
    id: string,
    userId: string,
  ): Promise<PracticeSessionDetailView> {
    const session = await this.prisma.practiceSession.findUnique({
      where: { id },
      include: { attempts: true },
    });

    if (!session) {
      throw new NotFoundException('Practice session not found');
    }

    await this.assertSessionOwner(session.studentId, userId);

    return {
      ...this.toSessionView(session),
      attempts: session.attempts.map((attempt) => this.toAttemptView(attempt)),
    };
  }

  async submitAnswer(
    sessionId: string,
    userId: string,
    input: SubmitPracticeAnswerInput,
  ): Promise<SubmitPracticeAnswerResponse> {
    const session = await this.requireSession(sessionId);
    await this.assertSessionOwner(session.studentId, userId);

    const question = await this.prisma.question.findUnique({
      where: { id: input.questionId },
    });
    if (!question) {
      throw new NotFoundException('Question not found');
    }

    const isCorrect = input.answerCode === question.correctAnswerCode;

    const updated = await this.prisma.questionAttempt.updateMany({
      where: {
        sessionId,
        questionId: input.questionId,
        studentAnswerCode: '',
      },
      data: {
        studentAnswerCode: input.answerCode,
        isCorrect,
        timeSpentSeconds: input.timeSpentSeconds,
        attemptedAt: new Date(),
      },
    });

    if (updated.count === 0) {
      throw new NotFoundException('Attempt not found or already answered');
    }

    await this.prisma.practiceSession.update({
      where: { id: sessionId },
      data: {
        questionsCompleted: { increment: 1 },
        ...(isCorrect ? { correctAnswers: { increment: 1 } } : {}),
      },
    });

    return { isCorrect, question: toQuestionView(question) };
  }

  async completeSession(
    sessionId: string,
    userId: string,
  ): Promise<PracticeSessionView> {
    const session = await this.requireSession(sessionId);
    await this.assertSessionOwner(session.studentId, userId);

    if (session.status === 'COMPLETED') {
      return this.toSessionView(session);
    }

    const completedAt = new Date();
    const totalTimeSeconds = Math.max(
      0,
      Math.floor((completedAt.getTime() - session.startedAt.getTime()) / 1000),
    );
    const completed = await this.prisma.practiceSession.update({
      where: { id: sessionId },
      data: {
        status: 'COMPLETED',
        completedAt,
        totalTimeSeconds,
      },
    });

    return this.toSessionView(completed);
  }

  async getSessionResults(
    sessionId: string,
    userId: string,
  ): Promise<PracticeSessionResult> {
    const session = await this.findSession(sessionId, userId);
    const totalAttempts = session.attempts.length;
    const correctAttempts = session.attempts.filter(
      (attempt) => attempt.isCorrect,
    ).length;
    const accuracy =
      totalAttempts > 0
        ? Math.round((correctAttempts / totalAttempts) * 100)
        : 0;

    return {
      session,
      totalQuestions: session.totalQuestions,
      questionsCompleted: session.questionsCompleted,
      correctAnswers: session.correctAnswers,
      accuracy,
    };
  }

  private async requireStudent(userId: string): Promise<StudentProfile> {
    const student = await this.prisma.studentProfile.findUnique({
      where: { userId },
    });

    if (!student) {
      throw new ForbiddenException('Only student accounts can practice');
    }

    return student;
  }

  private async requireSession(sessionId: string): Promise<PracticeSession> {
    const session = await this.prisma.practiceSession.findUnique({
      where: { id: sessionId },
    });

    if (!session) {
      throw new NotFoundException('Practice session not found');
    }

    return session;
  }

  private async assertSessionOwner(studentId: string, userId: string) {
    const student = await this.requireStudent(userId);

    if (student.id !== studentId) {
      throw new ForbiddenException('You cannot access this practice session');
    }
  }

  private toSessionView(session: PracticeSession): PracticeSessionView {
    return {
      id: session.id,
      studentId: session.studentId,
      sessionType: session.sessionType,
      examId: session.examId,
      jlptLevel: session.jlptLevel,
      skill: session.skill,
      totalQuestions: session.totalQuestions,
      questionsCompleted: session.questionsCompleted,
      correctAnswers: session.correctAnswers,
      totalTimeSeconds: session.totalTimeSeconds,
      status: session.status,
      startedAt: session.startedAt.toISOString(),
      completedAt: session.completedAt
        ? session.completedAt.toISOString()
        : null,
      createdAt: session.createdAt.toISOString(),
    };
  }

  private toAttemptView(attempt: QuestionAttempt): QuestionAttemptView {
    return {
      id: attempt.id,
      studentId: attempt.studentId,
      questionId: attempt.questionId,
      sessionId: attempt.sessionId,
      studentAnswerCode: attempt.studentAnswerCode,
      isCorrect: attempt.isCorrect,
      timeSpentSeconds: attempt.timeSpentSeconds,
      confidenceLevel: attempt.confidenceLevel,
      hintUsed: attempt.hintUsed,
      markedForReview: attempt.markedForReview,
      mistakeType: attempt.mistakeType,
      attemptedAt: attempt.attemptedAt.toISOString(),
    };
  }
}
