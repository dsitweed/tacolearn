import 'dotenv/config';

import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

import { PrismaPg } from '@prisma/adapter-pg';
import {
  ContentBookKind,
  Difficulty,
  ExamType,
  JlptLevel,
  LessonDifficulty,
  Prisma,
  PrismaClient,
  QuestionSection,
  QuestionSource,
  QuestionType,
} from 'generated/prisma/client';

/**
 * Import the myjlpt-study.web.app static content bundle (scraped by
 * scripts/scrape-myjlpt-study.mjs) into the TacoLearn schema.
 *
 * The source is N1-only and has no database export, so every row is given a
 * deterministic `mjl-` id. Re-running the import refreshes those rows.
 *
 * Mapping:
 *   vocabulary-books/*         -> Vocabulary + Lesson (vocabulary relation)
 *                                 + Quiz questions from lesson-NN-quiz.json
 *   grammar-books/* (flat)     -> GrammarPoint + one Lesson
 *   grammar-books/* (lessons)  -> Lesson (contentHtml as transcript) + Questions
 *   exams/*                    -> Exam + Questions
 *   question-books/*           -> Lesson + Questions (mondai-1 flashcards -> Vocabulary)
 *   reading-exams/*            -> Exam + Questions (passage folded into content)
 *   reading-books/*            -> Lesson + Questions
 *   listening-exams/*          -> Exam + Questions (transcript-based)
 *
 * Paths come from scripts/normalize-myjlpt-study.mjs. Index entries expose
 * `file`, books expose `directory`.
 */
const CONTENT_DIR = path.resolve(__dirname, '../content/myjlpt-study/data');
const LEVEL = JlptLevel.N1;
const BATCH_SIZE = 100;

type Textbook = {
  id: string;
  name: string;
  directory?: string;
  description?: string;
  category?: string;
  order?: number;
};
type SourceLesson = {
  id: string;
  name?: string;
  title?: string;
  stt?: number;
  order?: number;
  group?: string;
  contentHtml?: string;
};
 type VocabEntry = {
   id: string;
   word: string;
   reading?: string;
   meaning?: string;
   example?: string;
   exampleMeaning?: string;
 };
type VocabQuizQuestion = {
  wordId?: string;
  type: string;
  stem: string;
  options: string[];
  answer: number;
  explanation?: string;
};
type GrammarEntry = {
  id: string;
  grammar: string;
  meaning?: string;
  usage?: string;
  example?: string;
  exampleMeaning?: string;
};
type SourceQuestion = {
  id: string;
  question?: string;
  optionA?: string;
  optionB?: string;
  optionC?: string;
  optionD?: string;
  correctAnswer?: string;
  explanation?: string;
  mondai?: number;
  order?: number;
};
type ExamMeta = {
  id: string;
  title: string;
  level: string;
  type: 'vocabulary' | 'bunpo' | string;
  file?: string;
  description?: string;
  createdAt?: number;
};
type ExamQuestion = SourceQuestion & { mondai: number; order: number };
type DokkaiExam = {
  id: string;
  level: string;
  năm: string;
  mondai: number;
  file?: string;
};
type DokkaiQuestion = {
  id: string;
  passage?: string;
  question: string;
  option1?: string;
  option2?: string;
  option3?: string;
  option4?: string;
  correctAnswer: number;
  explanation?: string;
  order?: number;
  mondai?: number;
};
type ListeningExam = {
  id: string;
  level: string;
  title: string;
  năm: string;
  source?: string;
  mondai: Array<{
    no: number;
    title: string;
    titleVi?: string;
    items: Array<{
      no: number;
      situation?: { jp?: string; vi?: string };
      lines?: Array<{ speaker?: string; jp?: string; vi?: string }>;
      questions?: Array<{
        jp: string;
        vi?: string;
        answer?: number;
        options?: Array<{ no: number; jp: string; vi?: string }>;
      }>;
    }>;
  }>;
};
type DokkaiBook = {
  id: string;
  name: string;
  directory?: string;
  fullName?: string;
  description?: string;
};
type DokkaiBookQuestion = {
  label?: string;
  jp: string;
  choices: Array<{ no: number; jp: string; vi?: string }>;
  answer: number;
  explanationVi?: string;
};
type DokkaiBookItem = {
  id: string;
  label?: string;
  notes?: Array<{ jp?: string; vi?: string }>;
  passage?: Array<{ jp?: string; vi?: string }>;
  questions?: DokkaiBookQuestion[];
};
type DokkaiBookSection = {
  id: string;
  title: string;
  page?: string;
  items?: DokkaiBookItem[];
};

type VocabularySeed = Prisma.VocabularyUncheckedCreateInput;
type GrammarSeed = Prisma.GrammarPointUncheckedCreateInput;
type ExamSeed = {
  id: string;
  title: string;
  description: string;
  jlptLevel: JlptLevel;
  type: ExamType;
  year: number | null;
  month: number | null;
  totalQuestions: number;
  isPublished: boolean;
};
type LessonSeed = {
  id: string;
  title: string;
  description?: string;
  jlptLevel: JlptLevel;
  section: QuestionSection | null;
  bookId: string;
  bookTitle: string;
  bookKind: ContentBookKind;
  transcript?: string;
  difficulty: LessonDifficulty;
  vocabularyIds: string[];
  grammarPointIds: string[];
};
type QuestionSeed = {
  id: string;
  examId?: string;
  lessonId?: string;
  section: QuestionSection;
  skill: string;
  content: string;
  choices: Array<{ code: string; text: string }>;
  correctAnswerCode: string;
  explanation: string;
  tags: string[];
  source: QuestionSource;
  sourceReference: string;
  orderInExam?: number;
};

const anomalies: string[] = [];

const readJson = async <T>(relativePath: string): Promise<T> =>
  JSON.parse(await readFile(path.join(CONTENT_DIR, relativePath), 'utf8')) as T;

const cleanText = (value?: string): string =>
  (value ?? '').replace(/^[★☆\s　]+/, '').trim();

const cleanGrammarMeaning = (value?: string): string =>
  cleanText(value).replace(/^\d+(?:\.\d+)*\s*[:：-]?\s*/, '');

const parseYearMonth = (
  value: string | undefined,
): { year: number | null; month: number | null } => {
  const match = /(\d{4})-(\d{2})/.exec(value ?? '');
  return match
    ? { year: Number(match[1]), month: Number(match[2]) }
    : { year: null, month: null };
};

const requiredPath = (value: string | undefined, label: string): string => {
  if (!value) {
    throw new Error(
      `Missing path for ${label}; run scripts/normalize-myjlpt-study.mjs`,
    );
  }
  return value;
};

const lessonFile = (index: number): string =>
  `lesson-${String(index + 1).padStart(2, '0')}.json`;
const quizFile = (index: number): string =>
  `lesson-${String(index + 1).padStart(2, '0')}-quiz.json`;
const renderVocabStem = (value?: string): string =>
  cleanText(value)
    .replace(/<u>([\s\S]*?)<\/u>/gi, '【$1】')
    .replace(/<[^>]*>/g, '');

const codeFor = (value: number): string | null =>
  value >= 1 && value <= 4 ? ['A', 'B', 'C', 'D'][value - 1] : null;

const choiceList = (
  options: Array<[string, string | undefined]>,
): Array<{ code: string; text: string }> =>
  options
    .filter(([, text]) => (text ?? '').trim().length > 0)
    .map(([code, text]) => ({ code, text: (text ?? '').trim() }));

const VOCAB_SKILLS: Record<number, string> = {
  1: '漢字読み',
  2: '文脈規定',
  3: '言い換え類義',
  4: '用法',
};
const GRAMMAR_SKILLS: Record<number, string> = {
  5: '文法形式',
  6: '文の組み立て',
  7: '文章の文法',
};
const skillForMondai = (mondai: number): string =>
  VOCAB_SKILLS[mondai] ?? GRAMMAR_SKILLS[mondai] ?? `問題${mondai}`;
const sectionForMondai = (mondai: number): QuestionSection =>
  mondai >= 5 && mondai <= 7
    ? QuestionSection.GRAMMAR
    : QuestionSection.VOCABULARY;

export async function importMyjlptStudy(prisma: PrismaClient) {
  const vocabulary: VocabularySeed[] = [];
  const grammarPoints: GrammarSeed[] = [];
  const exams: ExamSeed[] = [];
  const lessons: LessonSeed[] = [];
  const questions: QuestionSeed[] = [];
  let vocabQuizQuestionCount = 0;

  // ---------------------------------------------------------------- vocab
  const textbooks = await readJson<Textbook[]>('vocabulary-books/books.json');
  for (const textbook of textbooks) {
    const isKanji = textbook.category === 'kanji';
    const bookDir = requiredPath(textbook.directory, `vocab ${textbook.id}`);
    const sourceLessons = await readJson<SourceLesson[]>(
      `${bookDir}/lessons.json`,
    );
    for (const [index, lesson] of sourceLessons.entries()) {
      const entries = await readJson<VocabEntry[]>(
        `${bookDir}/${lessonFile(index)}`,
      );
      const lessonId = `mjl-vl-${lesson.id}`;
      const vocabIds: string[] = [];
      for (const entry of entries) {
        const id = `mjl-v-${entry.id}`;
        vocabIds.push(id);
        vocabulary.push({
          id,
          word: entry.word,
          hiragana: entry.reading?.trim() || null,
          vietnameseMeaning: cleanText(entry.meaning),
          jlptLevel: LEVEL,
          partOfSpeech: isKanji ? 'kanji' : null,
          exampleSentences: [entry.example, entry.exampleMeaning]
            .map((value) => value?.trim())
            .filter((value): value is string => !!value),
        });
      }
      lessons.push({
        id: lessonId,
        title: `${textbook.name} / ${lesson.name ?? lesson.title ?? 'Bài học'}`,
        description: textbook.description ?? undefined,
        jlptLevel: LEVEL,
        section: isKanji ? QuestionSection.KANJI : QuestionSection.VOCABULARY,
        bookId: `mjl-vb-${textbook.id}`,
        bookTitle: textbook.name,
        bookKind: isKanji
          ? ContentBookKind.KANJI
          : ContentBookKind.VOCABULARY,
        difficulty: LessonDifficulty.BEGINNER,
        vocabularyIds: vocabIds,
        grammarPointIds: [],
      });
      const quizPath = `${bookDir}/${quizFile(index)}`;
      if (existsSync(path.join(CONTENT_DIR, quizPath))) {
        const quizQuestions = await readJson<VocabQuizQuestion[]>(quizPath);
        for (const [questionIndex, source] of quizQuestions.entries()) {
          const choices = choiceList(
            (source.options ?? []).slice(0, 4).map((option, optionIndex) => [
              codeFor(optionIndex + 1) ?? '',
              option,
            ]),
          );
          const answer = codeFor(source.answer);
          if (!answer || !choices.some((choice) => choice.code === answer)) {
            anomalies.push(
              `vocab quiz ${lesson.id}/${questionIndex}: answer ${source.answer} missing from choices`,
            );
            continue;
          }
          const testNo = Number(String(source.type).replace(/^m/, ''));
          questions.push({
            id: `mjl-q-vt-${lesson.id}-${questionIndex + 1}`,
            lessonId,
            section: QuestionSection.VOCABULARY,
            skill: VOCAB_SKILLS[testNo] ?? `語彙${testNo || ''}`,
            content: renderVocabStem(source.stem),
            choices,
            correctAnswerCode: answer,
            explanation: source.explanation ?? '',
            tags: ['myjlpt-study', 'n1', 'vocab-test', source.type],
            source: QuestionSource.TEXTBOOK,
            sourceReference: `myjlpt-study: ${textbook.name} / ${lesson.name ?? lesson.title ?? 'Bài học'} / ${source.type}`,
            orderInExam: questionIndex + 1,
          });
          vocabQuizQuestionCount += 1;
        }
      }
    }
  }
  console.log(
    `Vocabulary: ${vocabulary.length} entries, ${lessons.length} lessons, ${vocabQuizQuestionCount} quiz questions`,
  );

  // -------------------------------------------------------------- grammar
  const grammarBooks = await readJson<Array<Textbook & { kind?: string }>>(
    'grammar-books/books.json',
  );
  for (const book of grammarBooks) {
    const bookDir = requiredPath(book.directory, `grammar ${book.id}`);
    const lessonMeta = await readJson<SourceLesson[]>(
      `${bookDir}/lessons.json`,
    );
    if (book.kind === 'lesson' && lessonMeta.length > 0) {
      for (const [index, lesson] of lessonMeta.entries()) {
        const lessonId = `mjl-gl-${lesson.id}`;
        lessons.push({
          id: lessonId,
          title: `${book.name} 第${lesson.stt ?? 0}課`,
          description: book.description ?? undefined,
          jlptLevel: LEVEL,
          section: QuestionSection.GRAMMAR,
          bookId: `mjl-gb-${book.id}`,
          bookTitle: book.name,
          bookKind: ContentBookKind.GRAMMAR,
          transcript: lesson.contentHtml,
          difficulty: LessonDifficulty.INTERMEDIATE,
          vocabularyIds: [],
          grammarPointIds: [],
        });
        const sourceQuestions = await readJson<SourceQuestion[]>(
          `${bookDir}/${lessonFile(index)}`,
        );
        for (const source of sourceQuestions) {
          const mondai = source.mondai ?? 1;
          const choices = choiceList([
            ['A', source.optionA],
            ['B', source.optionB],
            ['C', source.optionC],
            ['D', source.optionD],
          ]);
          const answer = source.correctAnswer?.trim().toUpperCase();
          if (!answer || !choices.some((choice) => choice.code === answer)) {
            anomalies.push(
              `grammar question ${source.id}: answer ${answer} missing from choices`,
            );
            continue;
          }
          questions.push({
            id: `mjl-q-gr-${source.id}`,
            lessonId,
            section: QuestionSection.GRAMMAR,
            skill: skillForMondai(mondai),
            content: source.question ?? '',
            choices,
            correctAnswerCode: answer,
            explanation: source.explanation ?? '',
            tags: ['myjlpt-study', 'n1', 'grammar', `mondai-${mondai}`],
            source: QuestionSource.TEXTBOOK,
            sourceReference: `myjlpt-study: ${book.name} / 第${lesson.stt ?? 0}課 / 問題${mondai}`,
            orderInExam: source.order,
          });
        }
      }
    } else {
      const entries = await readJson<GrammarEntry[]>(
        `${bookDir}/grammar-points.json`,
      );
      const grammarPointIds: string[] = [];
      for (const entry of entries) {
        const id = `mjl-gp-${entry.id}`;
        grammarPointIds.push(id);
        grammarPoints.push({
          id,
          pattern: entry.grammar,
          vietnameseMeaning: cleanGrammarMeaning(entry.meaning),
          japaneseExplanation: entry.usage?.trim() || null,
          jlptLevel: LEVEL,
          exampleSentences: [entry.example, entry.exampleMeaning]
            .map((value) => value?.trim())
            .filter((value): value is string => !!value),
        });
      }
      lessons.push({
        id: `mjl-gl-${book.id}`,
        title: `${book.name}（文法リスト）`,
        description: book.description ?? undefined,
        jlptLevel: LEVEL,
        section: QuestionSection.GRAMMAR,
        bookId: `mjl-gb-${book.id}`,
        bookTitle: book.name,
        bookKind: ContentBookKind.GRAMMAR,
        difficulty: LessonDifficulty.INTERMEDIATE,
        vocabularyIds: [],
        grammarPointIds,
      });
    }
  }
  console.log(
    `Grammar: ${grammarPoints.length} points, ${questions.length} questions so far`,
  );

  // ---------------------------------------------------------------- exams
  const examMetas = await readJson<ExamMeta[]>('exams/index.json');
  for (const meta of examMetas) {
    const { year, month } = parseYearMonth(meta.title);
    const sourceQuestions = await readJson<ExamQuestion[]>(
      requiredPath(meta.file, `exam ${meta.id}`),
    );
    const examId = `mjl-ex-${meta.id}`;
    const section =
      meta.type === 'bunpo'
        ? QuestionSection.GRAMMAR
        : QuestionSection.VOCABULARY;
    exams.push({
      id: examId,
      title: meta.title,
      description:
        meta.description?.trim() ||
        `Đề ${meta.type === 'bunpo' ? '文法' : '文字・語彙'} ${year}-${String(month).padStart(2, '0')} từ myjlpt-study.`,
      jlptLevel: LEVEL,
      type: ExamType.OFFICIAL,
      year,
      month,
      totalQuestions: sourceQuestions.length,
      isPublished: true,
    });
    for (const source of sourceQuestions) {
      const mondai = source.mondai ?? 1;
      const choices = choiceList([
        ['A', source.optionA],
        ['B', source.optionB],
        ['C', source.optionC],
        ['D', source.optionD],
      ]);
      const answer = source.correctAnswer?.trim().toUpperCase();
      if (!answer || !choices.some((choice) => choice.code === answer)) {
        anomalies.push(
          `exam question ${source.id}: answer ${answer} missing from choices`,
        );
        continue;
      }
      questions.push({
        id: `mjl-q-ex-${source.id}`,
        examId,
        section,
        skill: skillForMondai(mondai),
        content: source.question ?? '',
        choices,
        correctAnswerCode: answer,
        explanation: source.explanation ?? '',
        tags: ['myjlpt-study', 'n1', `mondai-${mondai}`],
        source: QuestionSource.OFFICIAL_PAST_PAPER,
        sourceReference: `myjlpt-study: ${meta.title} / 問題${mondai}`,
        orderInExam: source.order,
      });
    }
  }
  console.log(`Exams: ${exams.length} exam papers`);

  // ------------------------------------------------------------- moji-goi
  const mojiBooks = await readJson<Array<Textbook & { kind?: string }>>(
    'question-books/books.json',
  );
  for (const book of mojiBooks) {
    const bookDir = requiredPath(book.directory, `moji-goi ${book.id}`);
    const sourceLessons = await readJson<SourceLesson[]>(
      `${bookDir}/lessons.json`,
    );
    for (const [index, lesson] of sourceLessons.entries()) {
      const lessonId = `mjl-ml-${book.id}-${lesson.id}`;
      const items = await readJson<
        Array<
          SourceQuestion & {
            word?: string;
            reading?: string;
            meaning?: string;
          }
        >
      >(`${bookDir}/${lessonFile(index)}`);
      const flashcardIds: string[] = [];
      const mondaiSet = new Set<number>();
      for (const item of items) {
        const mondai = item.mondai ?? 1;
        mondaiSet.add(mondai);
        const choices = choiceList([
          ['A', item.optionA],
          ['B', item.optionB],
          ['C', item.optionC],
          ['D', item.optionD],
        ]);
        if (choices.length === 0 && !item.question) {
          // mondai-1 word card: no four-option question, only word/reading/meaning.
          const vocabId = `mjl-mv-${item.id}`;
          flashcardIds.push(vocabId);
          vocabulary.push({
            id: vocabId,
            word: item.word ?? '',
            hiragana: item.reading?.trim() || null,
            vietnameseMeaning: cleanText(item.meaning),
            jlptLevel: LEVEL,
            exampleSentences: [],
          });
          continue;
        }
        const answer = item.correctAnswer?.trim().toUpperCase();
        if (!answer || !choices.some((choice) => choice.code === answer)) {
          anomalies.push(
            `moji question ${item.id}: answer ${answer} missing from choices`,
          );
          continue;
        }
        questions.push({
          id: `mjl-q-mj-${item.id}`,
          lessonId,
          section: sectionForMondai(mondai),
          skill: skillForMondai(mondai),
          content: item.question?.trim() || item.word || '',
          choices,
          correctAnswerCode: answer,
          explanation: item.explanation ?? '',
          tags: ['myjlpt-study', 'n1', 'moji-goi', `mondai-${mondai}`],
          source: QuestionSource.TEXTBOOK,
          sourceReference: `myjlpt-study: ${book.name} / ${lesson.title ?? lesson.name ?? ''} / 問題${mondai}`,
          orderInExam: item.order,
        });
      }
      const onlyGrammar = [...mondaiSet].every(
        (mondai) => sectionForMondai(mondai) === QuestionSection.GRAMMAR,
      );
      const onlyVocab = [...mondaiSet].every(
        (mondai) => sectionForMondai(mondai) === QuestionSection.VOCABULARY,
      );
      lessons.push({
        id: lessonId,
        title: `${book.name} / ${lesson.title ?? lesson.name ?? '第1回'}`,
        description: book.description ?? undefined,
        jlptLevel: LEVEL,
        section: onlyGrammar
          ? QuestionSection.GRAMMAR
          : onlyVocab
            ? QuestionSection.VOCABULARY
            : null,
        bookId: `mjl-qb-${book.id}`,
        bookTitle: book.name,
        bookKind: ContentBookKind.PRACTICE,
        difficulty: LessonDifficulty.INTERMEDIATE,
        vocabularyIds: flashcardIds,
        grammarPointIds: [],
      });
    }
  }
  console.log(
    `Moji-goi: ${mojiBooks.length} books, questions so far ${questions.length}`,
  );

  // --------------------------------------------------------------- dokkai
  const dokkaiExams = await readJson<DokkaiExam[]>('reading-exams/index.json');
  for (const meta of dokkaiExams) {
    const sourceQuestions = await readJson<DokkaiQuestion[]>(
      requiredPath(meta.file, `reading exam ${meta.id}`),
    );
    const examId = `mjl-dk-${meta.id}`;
    const { year, month } = parseYearMonth(meta['năm']);
    const title = `読解 ${meta['năm']} 問題${meta.mondai}`;
    exams.push({
      id: examId,
      title,
      description: `Đề đọc hiểu ${meta.level} ${meta['năm']} 問題${meta.mondai} từ myjlpt-study.`,
      jlptLevel: LEVEL,
      type: ExamType.OFFICIAL,
      year,
      month,
      totalQuestions: sourceQuestions.length,
      isPublished: true,
    });
    for (const source of sourceQuestions) {
      const choices = choiceList([
        ['A', source.option1],
        ['B', source.option2],
        ['C', source.option3],
        ['D', source.option4],
      ]);
      const answer = codeFor(source.correctAnswer);
      if (!answer || !choices.some((choice) => choice.code === answer)) {
        anomalies.push(
          `dokkai question ${source.id}: invalid answer ${source.correctAnswer}`,
        );
        continue;
      }
      const passage = source.passage?.trim() ?? '';
      questions.push({
        id: `mjl-q-dk-${source.id}`,
        examId,
        section: QuestionSection.READING,
        skill: `読解問題${source.mondai ?? meta.mondai}`,
        content: [passage, source.question].filter(Boolean).join('\n\n'),
        choices,
        correctAnswerCode: answer,
        explanation: source.explanation ?? '',
        tags: [
          'myjlpt-study',
          'n1',
          'dokkai',
          `mondai-${source.mondai ?? meta.mondai}`,
        ],
        source: QuestionSource.OFFICIAL_PAST_PAPER,
        sourceReference: `myjlpt-study: ${title}`,
        orderInExam: source.order,
      });
    }
  }
  console.log(`Dokkai: ${dokkaiExams.length} exam papers`);

  // ---------------------------------------------------------- dokkai book
  const dokkaiBooks = await readJson<DokkaiBook[]>('reading-books/books.json');
  for (const book of dokkaiBooks) {
    const bookDir = requiredPath(book.directory, `reading book ${book.id}`);
    const groups = await readJson<
      Array<{ id: string; sections: Array<Omit<DokkaiBookSection, 'items'>> }>
    >(`${bookDir}/sections.json`);
    const sections = groups.flatMap((group) => group.sections ?? []);
    for (const section of sections) {
      const lessonId = `mjl-dbl-${book.id}-${section.id}`;
      const file = await readJson<{ items?: DokkaiBookItem[] }>(
        `${bookDir}/${section.id}.json`,
      );
      const items = file.items ?? [];
      const transcriptParts: string[] = [];
      for (const item of items) {
        const passage = (item.passage ?? [])
          .map((paragraph) =>
            [paragraph.jp, paragraph.vi].filter(Boolean).join('\n'),
          )
          .join('\n\n');
        if (passage) transcriptParts.push(passage);
        const questionPassage = (item.passage ?? [])
          .map((paragraph) => paragraph.jp ?? '')
          .join('\n');
        for (const [index, question] of (item.questions ?? []).entries()) {
          const choices = choiceList(
            question.choices.map((choice) => [
              codeFor(choice.no) ?? '',
              choice.jp,
            ]),
          );
          const answer = codeFor(question.answer);
          if (!answer || !choices.some((choice) => choice.code === answer)) {
            anomalies.push(
              `dokkai-book question ${section.id}/${item.id}/${index}: invalid answer`,
            );
            continue;
          }
          const correct = choices.find((choice) => choice.code === answer);
          questions.push({
            id: `mjl-q-db-${section.id}-${item.id}-${index}`,
            lessonId,
            section: QuestionSection.READING,
            skill: item.label ?? section.title,
            content: [questionPassage, question.jp]
              .filter(Boolean)
              .join('\n\n'),
            choices,
            correctAnswerCode: answer,
            explanation: [
              question.explanationVi ?? '',
              `Đáp án đúng: ${correct?.text ?? ''}`,
            ]
              .filter(Boolean)
              .join('\n\n'),
            tags: ['myjlpt-study', 'n1', 'dokkai-book', book.id],
            source: QuestionSource.TEXTBOOK,
            sourceReference: `myjlpt-study: ${book.fullName ?? book.name} / ${section.title}`,
          });
        }
      }
      lessons.push({
        id: lessonId,
        title: `${book.name} / ${section.title}`,
        description: section.page
          ? `Trang ${section.page} — ${book.fullName ?? book.name}`
          : (book.fullName ?? book.name),
        jlptLevel: LEVEL,
        section: QuestionSection.READING,
        bookId: `mjl-rb-${book.id}`,
        bookTitle: book.name,
        bookKind: ContentBookKind.READING,
        transcript: transcriptParts.join('\n\n').slice(0, 200_000) || undefined,
        difficulty: LessonDifficulty.INTERMEDIATE,
        vocabularyIds: [],
        grammarPointIds: [],
      });
    }
  }
  console.log(`Dokkai book: ${dokkaiBooks.length} books`);

  // ------------------------------------------------------------- listening
  const listeningIndex = await readJson<
    Array<{
      id: string;
      level: string;
      title: string;
      năm: string;
      file?: string;
    }>
  >('listening-exams/index.json');
  for (const meta of listeningIndex) {
    const exam = await readJson<ListeningExam>(
      requiredPath(meta.file, `listening exam ${meta.id}`),
    );
    const examId = `mjl-ls-${meta.id}`;
    const { year, month } = parseYearMonth(meta['năm']);
    let count = 0;
    const examQuestions: QuestionSeed[] = [];
    for (const mondai of exam.mondai) {
      for (const item of mondai.items) {
        const situationJp = item.situation?.jp ?? '';
        const situationVi = item.situation?.vi ?? '';
        const scriptJp = (item.lines ?? [])
          .map((line) => `${line.speaker ?? ''}：${line.jp ?? ''}`)
          .join('\n');
        const scriptVi = (item.lines ?? [])
          .map((line) => `${line.speaker ?? ''}: ${line.vi ?? ''}`)
          .join('\n');
        for (const [index, question] of (item.questions ?? []).entries()) {
          const choices = choiceList(
            (question.options ?? []).map((option) => [
              codeFor(option.no) ?? '',
              option.jp,
            ]),
          );
          const answer = question.answer ? codeFor(question.answer) : null;
          if (!answer || !choices.some((choice) => choice.code === answer)) {
            anomalies.push(
              `listening question ${meta.id}/${mondai.no}/${item.no}/${index}: invalid answer`,
            );
            continue;
          }
          const correct = choices.find((choice) => choice.code === answer);
          examQuestions.push({
            id: `mjl-q-ls-${meta.id}-${mondai.no}-${item.no}-${index}`,
            examId,
            section: QuestionSection.LISTENING,
            skill: `${mondai.no}: ${mondai.titleVi ?? mondai.title}`,
            content: [situationJp, scriptJp, question.jp]
              .filter(Boolean)
              .join('\n\n'),
            choices,
            correctAnswerCode: answer,
            explanation: [
              situationVi,
              scriptVi,
              question.vi ?? '',
              `Đáp án đúng: ${correct?.text ?? ''}`,
            ]
              .filter(Boolean)
              .join('\n\n'),
            tags: ['myjlpt-study', 'n1', 'listening', `mondai-${mondai.no}`],
            source: QuestionSource.OFFICIAL_PAST_PAPER,
            sourceReference: `myjlpt-study: ${meta.title}`,
          });
          count += 1;
        }
      }
    }
    exams.push({
      id: examId,
      title: meta.title,
      description:
        exam.source?.trim() ||
        `Transcript đề nghe ${meta.level} ${meta['năm']} từ myjlpt-study.`,
      jlptLevel: LEVEL,
      type: ExamType.OFFICIAL,
      year,
      month,
      totalQuestions: count,
      isPublished: true,
    });
    questions.push(...examQuestions);
  }
  console.log(`Listening: ${listeningIndex.length} exams`);

  console.log(
    `\nPrepared: ${vocabulary.length} vocabulary, ${grammarPoints.length} grammar points, ` +
      `${lessons.length} lessons, ${exams.length} exams, ${questions.length} questions ` +
      `(${vocabQuizQuestionCount} vocab quiz)`,
  );
  if (anomalies.length > 0) {
    console.log(`Skipped ${anomalies.length} malformed source rows:`);
    for (const anomaly of anomalies.slice(0, 10)) console.log(`  - ${anomaly}`);
  }

  // --------------------------------------------------------------- writes
  let written = 0;
  const runBatched = async <T>(
    label: string,
    rows: T[],
    fn: (row: T) => Prisma.PrismaPromise<unknown>,
  ) => {
    for (let index = 0; index < rows.length; index += BATCH_SIZE) {
      const batch = rows.slice(index, index + BATCH_SIZE);
      await prisma.$transaction(batch.map(fn), {
        timeout: 120_000,
        maxWait: 20_000,
      });
      written += batch.length;
      if (
        index % (BATCH_SIZE * 20) === 0 ||
        index + BATCH_SIZE >= rows.length
      ) {
        console.log(
          `  ${label}: ${Math.min(index + BATCH_SIZE, rows.length)}/${rows.length}`,
        );
      }
    }
  };

  await runBatched('vocabulary', vocabulary, (row: VocabularySeed) =>
    prisma.vocabulary.upsert({
      where: { id: row.id },
      create: row,
      update: {
        word: row.word,
        hiragana: row.hiragana,
        vietnameseMeaning: row.vietnameseMeaning,
        jlptLevel: row.jlptLevel,
        partOfSpeech: row.partOfSpeech,
        exampleSentences: row.exampleSentences,
      },
    }),
  );

  await runBatched('grammar points', grammarPoints, (row: GrammarSeed) =>
    prisma.grammarPoint.upsert({
      where: { id: row.id },
      create: row,
      update: {
        pattern: row.pattern,
        vietnameseMeaning: row.vietnameseMeaning,
        japaneseExplanation: row.japaneseExplanation,
        jlptLevel: row.jlptLevel,
        exampleSentences: row.exampleSentences,
      },
    }),
  );

  await runBatched('exams', exams, (row: ExamSeed) =>
    prisma.exam.upsert({
      where: { id: row.id },
      create: row,
      update: {
        title: row.title,
        description: row.description,
        jlptLevel: row.jlptLevel,
        type: row.type,
        year: row.year,
        month: row.month,
        totalQuestions: row.totalQuestions,
        isPublished: row.isPublished,
      },
    }),
  );

  await runBatched('lessons', lessons, (row: LessonSeed) => {
    const create: Prisma.LessonCreateInput = {
      id: row.id,
      title: row.title,
      description: row.description ?? null,
      jlptLevel: row.jlptLevel,
      section: row.section,
      bookId: row.bookId,
      bookTitle: row.bookTitle,
      bookKind: row.bookKind,
      transcript: row.transcript ?? null,
      difficulty: row.difficulty,
      vocabulary: row.vocabularyIds.length
        ? { connect: row.vocabularyIds.map((id) => ({ id })) }
        : undefined,
      grammarPoints: row.grammarPointIds.length
        ? { connect: row.grammarPointIds.map((id) => ({ id })) }
        : undefined,
    };
    const update: Prisma.LessonUpdateInput = {
      title: row.title,
      description: row.description ?? null,
      jlptLevel: row.jlptLevel,
      section: row.section,
      bookId: row.bookId,
      bookTitle: row.bookTitle,
      bookKind: row.bookKind,
      transcript: row.transcript ?? null,
      difficulty: row.difficulty,
      vocabulary: row.vocabularyIds.length
        ? { set: row.vocabularyIds.map((id) => ({ id })) }
        : { set: [] },
      grammarPoints: row.grammarPointIds.length
        ? { set: row.grammarPointIds.map((id) => ({ id })) }
        : { set: [] },
    };
    return prisma.lesson.upsert({ where: { id: row.id }, create, update });
  });

  await runBatched('questions', questions, (row: QuestionSeed) => {
    const data = {
      jlptLevel: LEVEL,
      section: row.section,
      skill: row.skill,
      questionType: QuestionType.MULTIPLE_CHOICE,
      difficulty: Difficulty.MEDIUM,
      content: row.content,
      choices: row.choices,
      correctAnswerCode: row.correctAnswerCode,
      explanation: row.explanation,
      tags: row.tags,
      source: row.source,
      sourceReference: row.sourceReference,
      orderInExam: row.orderInExam,
      ...(row.examId ? { exam: { connect: { id: row.examId } } } : {}),
      ...(row.lessonId ? { lessons: { connect: [{ id: row.lessonId }] } } : {}),
    };
    return prisma.question.upsert({
      where: { id: row.id },
      create: { id: row.id, ...data },
      update: data,
    });
  });

  console.log(`\nImported ${written} rows from ${CONTENT_DIR}`);
  console.log(
    `DB totals: vocabulary=${await prisma.vocabulary.count()} grammarPoints=${await prisma.grammarPoint.count()} ` +
      `exams=${await prisma.exam.count()} lessons=${await prisma.lesson.count()} questions=${await prisma.question.count()}`,
  );
}

async function main() {
  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
  });
  try {
    await importMyjlptStudy(prisma);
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
