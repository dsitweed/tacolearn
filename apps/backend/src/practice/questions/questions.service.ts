import { Injectable } from '@nestjs/common';
import type { QuestionStatsView, QuestionView } from '@tacolearn/contracts';
import { toQuestionView } from 'core/common/presenters/question.presenter';
import { PrismaService } from 'core/prisma/prisma.service';
import type { JlptLevel, QuestionSection } from 'generated/prisma/client';

@Injectable()
export class QuestionsService {
  constructor(private prisma: PrismaService) {}

  async findManyByLevelAndSection(
    jlptLevel: JlptLevel,
    section: QuestionSection,
    limit: number = 10,
  ): Promise<QuestionView[]> {
    const questions = await this.prisma.question.findMany({
      where: {
        jlptLevel,
        section,
      },
      take: limit,
      orderBy: { createdAt: 'desc' },
    });
    return questions.map((question) => toQuestionView(question));
  }

  async findManyByLevel(
    jlptLevel: JlptLevel,
    limit: number = 10,
  ): Promise<QuestionView[]> {
    const questions = await this.prisma.question.findMany({
      where: {
        jlptLevel,
      },
      take: limit,
      orderBy: { createdAt: 'desc' },
    });
    return questions.map((question) => toQuestionView(question));
  }

  async findOne(id: string): Promise<QuestionView | null> {
    const question = await this.prisma.question.findUnique({
      where: { id },
    });
    return question ? toQuestionView(question) : null;
  }

  async findRandomByLevelAndSection(
    jlptLevel: JlptLevel,
    section: QuestionSection,
    count: number,
  ): Promise<QuestionView[]> {
    const questions = await this.prisma.question.findMany({
      where: {
        jlptLevel,
        section,
      },
      take: count,
      orderBy: { createdAt: 'desc' },
    });
    return questions.map((question) => toQuestionView(question));
  }

  async getStats(jlptLevel?: JlptLevel): Promise<QuestionStatsView> {
    const where = jlptLevel ? { jlptLevel } : {};
    const total = await this.prisma.question.count({ where });
    const bySection = await this.prisma.question.groupBy({
      by: ['section'],
      where,
      _count: { id: true },
    });
    return {
      total,
      bySection: Object.fromEntries(
        bySection.map((s) => [s.section, s._count.id]),
      ),
    };
  }
}
