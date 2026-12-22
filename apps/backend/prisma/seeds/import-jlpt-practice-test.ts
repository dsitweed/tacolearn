import 'dotenv/config';

import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

import { PrismaPg } from '@prisma/adapter-pg';
import {
  Difficulty,
  ExamType,
  JlptLevel,
  PrismaClient,
  QuestionSection,
  QuestionSource,
  QuestionType,
} from 'generated/prisma/client';

const CONTENT_DIR = path.resolve(__dirname, '../content/jlpt-practice-tests');
const LEVELS = ['n5', 'n4', 'n3', 'n2'] as const;
const LEVEL_ENUM: Record<string, JlptLevel> = {
  n5: JlptLevel.N5,
  n4: JlptLevel.N4,
  n3: JlptLevel.N3,
  n2: JlptLevel.N2,
};
const DURATION_MINUTES: Record<string, number> = { N2: 155, N3: 140 };
const SECTIONS = new Set(Object.values(QuestionSection));

type ScrapedChoice = { code: string; text: string };
type ScrapedQuestion = {
  order: number;
  section: string;
  skill: string;
  instruction: string;
  problemNumber: number | null;
  content: string;
  choices: ScrapedChoice[];
  correctAnswerCode: string;
  starOrder: number[] | null;
  sourceReference: string;
};
type ScrapedPaper = {
  level: string;
  kind?: 'dated' | 'numbered';
  date: string;
  year: number | null;
  month: number | null;
  totalQuestions: number;
  questions: ScrapedQuestion[];
};

function isNumbered(paper: ScrapedPaper) {
  return paper.kind === 'numbered' || paper.month === null;
}

function questionData(examId: string, paper: ScrapedPaper) {
  return paper.questions.map((question) => {
    if (!SECTIONS.has(question.section as QuestionSection)) {
      throw new Error(`Unknown section "${question.section}" in ${examId}`);
    }
    const correct = question.choices.find(
      (choice) => choice.code === question.correctAnswerCode,
    );
    if (!correct) {
      throw new Error(
        `Answer ${question.correctAnswerCode} missing from choices in ${examId} q${question.order}`,
      );
    }
    return {
      id: `${examId}-q${String(question.order).padStart(3, '0')}`,
      jlptLevel: LEVEL_ENUM[paper.level.toLowerCase()],
      section: question.section as QuestionSection,
      skill: question.skill,
      questionType: QuestionType.MULTIPLE_CHOICE,
      difficulty: Difficulty.MEDIUM,
      content: question.content,
      choices: question.choices,
      correctAnswerCode: question.correctAnswerCode,
      explanation: '',
      tags: isNumbered(paper)
        ? ['jlpt', paper.level, `practice-${paper.date}`, 'practice-set']
        : [
            'jlpt',
            paper.level,
            `${paper.year}-${paper.month}`,
            'official-past-paper',
          ],
      source: isNumbered(paper)
        ? QuestionSource.MANUAL
        : QuestionSource.OFFICIAL_PAST_PAPER,
      sourceReference: question.sourceReference,
      examId,
      orderInExam: question.order,
    };
  });
}

async function importPaper(prisma: PrismaClient, paper: ScrapedPaper) {
  const numbered = isNumbered(paper);
  const levelName = paper.level.toLowerCase();
  const examId = numbered
    ? `jlpt-pt-${levelName}-practice-${paper.date}`
    : `jlpt-pt-${levelName}-${paper.date}`;
  const level = LEVEL_ENUM[levelName];
  if (!level) throw new Error(`Unknown level ${paper.level}`);
  if (paper.questions.length !== paper.totalQuestions) {
    throw new Error(
      `${examId}: expected ${paper.totalQuestions} questions, found ${paper.questions.length}`,
    );
  }

  const monthName = paper.month === 7 ? 'July' : 'December';
  const examFields = numbered
    ? {
        title: `JLPT ${level} - Practice Test ${paper.date}`,
        description: `Bộ luyện tập JLPT ${level} số ${paper.date} (không phải đề thi chính thức), số hóa từ jlptpracticetest.com.`,
        jlptLevel: level,
        type: ExamType.MOCK,
        year: null,
        month: null,
        durationMinutes: null,
        totalQuestions: paper.totalQuestions,
        isPublished: true,
      }
    : {
        title: `JLPT ${level} - ${paper.year} ${monthName}`,
        description: `Đề thi JLPT ${level} kỳ tháng ${paper.month}/${paper.year}, số hóa từ jlptpracticetest.com.`,
        jlptLevel: level,
        type: ExamType.OFFICIAL,
        year: paper.year,
        month: paper.month,
        durationMinutes: DURATION_MINUTES[level] ?? null,
        totalQuestions: paper.totalQuestions,
        isPublished: true,
      };

  const questions = questionData(examId, paper);

  await prisma.$transaction(
    async (tx) => {
      await tx.exam.upsert({
        where: { id: examId },
        create: { id: examId, ...examFields },
        update: examFields,
      });
      await tx.question.deleteMany({
        where: { examId, id: { notIn: questions.map((q) => q.id) } },
      });
      for (const question of questions) {
        await tx.question.upsert({
          where: { id: question.id },
          create: question,
          update: {
            jlptLevel: question.jlptLevel,
            section: question.section,
            skill: question.skill,
            difficulty: question.difficulty,
            content: question.content,
            choices: question.choices,
            correctAnswerCode: question.correctAnswerCode,
            explanation: question.explanation,
            tags: question.tags,
            source: question.source,
            sourceReference: question.sourceReference,
            examId: question.examId,
            orderInExam: question.orderInExam,
          },
        });
      }
    },
    { timeout: 60_000 },
  );

  return paper.totalQuestions;
}

export async function importJlptPracticeTests(prisma: PrismaClient) {
  let papers = 0;
  let questions = 0;

  for (const level of LEVELS) {
    const dir = path.join(CONTENT_DIR, level);
    const files = (await readdir(dir))
      .filter((file) => file.endsWith('.json'))
      .sort();
    console.log(`\n${level.toUpperCase()}: ${files.length} papers`);

    for (const [index, file] of files.entries()) {
      const paper = JSON.parse(
        await readFile(path.join(dir, file), 'utf8'),
      ) as ScrapedPaper;
      const count = await importPaper(prisma, paper);
      papers += 1;
      questions += count;
      console.log(
        `  [${index + 1}/${files.length}] ${paper.level}/${paper.date}: ${count} questions`,
      );
    }
  }

  console.log(`\nImported ${papers} exams, ${questions} questions.`);
  return { papers, questions };
}

async function main() {
  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
  });
  try {
    await importJlptPracticeTests(prisma);
  } finally {
    await prisma.$disconnect();
  }
}

if (require.main === module) {
  main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
