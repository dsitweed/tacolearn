#!/usr/bin/env node
/**
 * Normalize myjlpt-study scraped content into stable, human-readable paths.
 *
 * The scraper writes source IDs (UUIDs, Vietnamese field names, flat folders).
 * This script rewrites only the content tree, keeping the source metadata:
 *
 *   vocabulary-books/<book-slug>/{books,lessons,lesson-NN,lesson-NN-quiz}.json
 *   grammar-books/<book-slug>/{books,lessons,grammar-points,lesson-NN}.json
 *   question-books/<book-slug>/{books,lessons,lesson-NN}.json
 *   reading-books/<book-slug>/{books,sections,<section>.json}
 *   exams/index.json + exams/<level>/{vocabulary,grammar}/<YYYY-MM>.json
 *   reading-exams/index.json + reading-exams/<level>/<YYYY-MM>/mondai-NN.json
 *   listening-exams/index.json + listening-exams/<level>/<YYYY-MM>.json
 *
 * Index entries carry a `file` field and books carry their `directory`, so the
 * importer never has to reconstruct paths from source UUIDs.
 *
 * Usage: node scripts/normalize-myjlpt-study.mjs
 * The scraper also calls normalizeMyjlptStudy() after downloading.
 */
import { existsSync } from 'node:fs';
import {
  copyFile,
  mkdir,
  readFile,
  readdir,
  rename,
  rm,
  writeFile,
} from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_CONTENT_DIR = path.resolve(
  HERE,
  '../prisma/content/myjlpt-study',
);

const BOOK_SETS = [
  {
    source: 'vocab/textbooks.json',
    sourceDir: 'vocab',
    target: 'vocabulary-books',
    lessonSubdir: '',
    slugs: {
      '34769481-c5b6-423f-a4bf-04bf6d382757': 'n1-tettei-training',
      '4ae5bd0a-fc61-4298-b516-3f3bc7fbc934': 'n1-mimikara-oboeru',
      'cc7c6212-9021-4c12-b878-bc211e19172a': 'n1-shinkanzen-goi-1',
      'f0ab2f34-f18d-412b-8096-b06cd8f8fb00': 'n1-shinkanzen-goi-2',
      '35faa003-85bc-438a-bf2a-110c1d00715b': 'n1-shinkanzen-kanji',
    },
  },
  {
    source: 'grammar/books.json',
    sourceDir: 'grammar',
    target: 'grammar-books',
    lessonSubdir: 'lesson',
    slugs: {
      '0110c530-3167-45d5-837e-2179e3d5d956': 'n1-shinkanzen-bunpou-97',
      'e7311616-aca8-4aea-b2b5-ad641a25d7d6': 'n1-bunpou-205-tests',
      'kakomon-bunpou-350': 'n1-kakomon-bunpou-350',
    },
  },
  {
    source: 'moji-goi/books.json',
    sourceDir: 'moji-goi',
    target: 'question-books',
    lessonSubdir: 'lesson',
    slugs: {
      'd7c3dda3-f697-4aad-b595-87096475b8fd': 'n1-moji-goi-9-lessons',
      '1803dbae-946b-47f4-8ee4-8ec698eed5b4': 'n1-bunpou-50-sets',
      '2f2f43e9-98b9-4ca9-b446-519bbdc794f8': 'n1-bunpou-drill',
      'f5a252e1-5a22-498a-aada-90b096915e26': 'n1-moji-goi-drill',
      '2f1d72d8-bdb7-4d83-a7be-42ffa3583793': 'n1-20-day-language-knowledge',
      'd7bad494-1c5e-42a6-b6fa-523a0ce98086': 'n1-vocabulary-20-tests',
      'e9dc0eee-eb73-4368-8f55-d42dbf67b431': 'n1-synonym-700',
    },
  },
  {
    source: 'dokkai-books/books.json',
    sourceDir: 'dokkai-books',
    target: 'reading-books',
    lessonSubdir: '',
    slugs: {
      'dokkai-kouryaku-n1': 'n1-dokkai-kouryaku',
    },
  },
];

const OLD_DIRS = [
  'vocab',
  'vocab-test2',
  'grammar',
  'moji-goi',
  'dokkai-books',
  'dokkai',
  'listening',
];

function pad2(value) {
  return String(value).padStart(2, '0');
}

async function readJson(dataDir, relativePath) {
  return JSON.parse(await readFile(path.join(dataDir, relativePath), 'utf8'));
}

async function writeJson(dataDir, relativePath, value) {
  const target = path.join(dataDir, relativePath);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, `${JSON.stringify(value, null, 2)}\n`);
}

async function moveFile(dataDir, from, to) {
  const source = path.join(dataDir, from);
  const target = path.join(dataDir, to);
  if (!existsSync(source)) {
    if (existsSync(target)) return;
    throw new Error(`Missing source file: ${from}`);
  }
  await mkdir(path.dirname(target), { recursive: true });
  await rm(target, { force: true });
  try {
    await rename(source, target);
  } catch (error) {
    if (error.code !== 'EXDEV') throw error;
    await copyFile(source, target);
    await rm(source);
  }
}

function bookSlug(set, book, index) {
  return set.slugs[book.id] ?? `book-${pad2(index + 1)}`;
}

function lessonFile(index) {
  return `lesson-${pad2(index + 1)}.json`;
}

function formatExamDate(title) {
  const match = /(\d{4})-(\d{2})/.exec(String(title ?? ''));
  if (!match)
    throw new Error(`Cannot derive YYYY-MM from exam title: ${title}`);
  return `${match[1]}-${match[2]}`;
}

async function normalizeBookSet(dataDir, set, vocabQuizLessonIds) {
  if (!existsSync(path.join(dataDir, set.source))) {
    if (existsSync(path.join(dataDir, set.target, 'books.json'))) {
      console.log(`  ${set.source} already normalized -> ${set.target}/`);
      return;
    }
    throw new Error(`Missing book index: ${set.source}`);
  }
  const books = await readJson(dataDir, set.source);
  const targetDir = set.target;
  let moved = 0;

  for (const [index, book] of books.entries()) {
    const slug = bookSlug(set, book, index);
    const sourceDir = `${set.sourceDir}/${book.id}`;
    const targetBookDir = `${targetDir}/${slug}`;
    book.directory = targetBookDir;

    const lessonsPath = `${sourceDir}/lessons.json`;
    if (existsSync(path.join(dataDir, lessonsPath))) {
      const lessons = await readJson(dataDir, lessonsPath);
      for (const [lessonIndex, lesson] of lessons.entries()) {
        const sourceLesson = set.lessonSubdir
          ? `${sourceDir}/${set.lessonSubdir}/${lesson.id}.json`
          : `${sourceDir}/${lesson.id}.json`;
        await moveFile(
          dataDir,
          sourceLesson,
          `${targetBookDir}/${lessonFile(lessonIndex)}`,
        );
        if (
          set.target === 'vocabulary-books' &&
          vocabQuizLessonIds.has(lesson.id)
        ) {
          await moveFile(
            dataDir,
            `vocab-test2/${lesson.id}.json`,
            `${targetBookDir}/${lessonFile(lessonIndex).replace(/\.json$/, '-quiz.json')}`,
          );
        }
        moved += 1;
      }
      await writeJson(dataDir, `${targetBookDir}/lessons.json`, lessons);
    }

    const grammarPoints = `${sourceDir}/grammars.json`;
    if (existsSync(path.join(dataDir, grammarPoints))) {
      await moveFile(
        dataDir,
        grammarPoints,
        `${targetBookDir}/grammar-points.json`,
      );
    }

    const sections = `${sourceDir}/sections.json`;
    if (existsSync(path.join(dataDir, sections))) {
      const sectionGroups = await readJson(dataDir, sections);
      for (const group of sectionGroups) {
        for (const section of group.sections ?? []) {
          await moveFile(
            dataDir,
            `${sourceDir}/${section.id}.json`,
            `${targetBookDir}/${section.id}.json`,
          );
        }
      }
      await moveFile(dataDir, sections, `${targetBookDir}/sections.json`);
    }
  }

  await writeJson(dataDir, `${targetDir}/books.json`, books);
  await rm(path.join(dataDir, set.sourceDir), { recursive: true, force: true });
  console.log(
    `  ${set.source} -> ${targetDir}/ (${books.length} books, ${moved} lesson/section files)`,
  );
}

async function normalizeExams(dataDir) {
  const index = await readJson(dataDir, 'exams/index.json');
  for (const exam of index) {
    const typeDir = exam.type === 'bunpo' ? 'grammar' : 'vocabulary';
    exam.file = `exams/${String(exam.level).toLowerCase()}/${typeDir}/${formatExamDate(exam.title)}.json`;
    await moveFile(dataDir, `exams/${exam.id}.json`, exam.file);
  }
  await writeJson(dataDir, 'exams/index.json', index);
  console.log(`  exams/index.json (${index.length} papers)`);
}

async function normalizeReadingExams(dataDir) {
  const index = await readJson(dataDir, 'dokkai/exams.json');
  for (const exam of index) {
    exam.file = `reading-exams/${String(exam.level).toLowerCase()}/${exam['năm']}/mondai-${pad2(exam.mondai)}.json`;
    await moveFile(dataDir, `dokkai/${exam.id}.json`, exam.file);
  }
  await writeJson(dataDir, 'reading-exams/index.json', index);
  await rm(path.join(dataDir, 'dokkai'), { recursive: true, force: true });
  console.log(`  reading-exams/index.json (${index.length} passages)`);
}

async function normalizeListeningExams(dataDir) {
  const index = await readJson(dataDir, 'listening/index.json');
  for (const exam of index) {
    exam.file = `listening-exams/${String(exam.level).toLowerCase()}/${exam['năm']}.json`;
    await moveFile(dataDir, `listening/${exam.id}.json`, exam.file);
  }
  await writeJson(dataDir, 'listening-exams/index.json', index);
  await rm(path.join(dataDir, 'listening'), { recursive: true, force: true });
  console.log(`  listening-exams/index.json (${index.length} papers)`);
}

export async function normalizeMyjlptStudy(contentDir = DEFAULT_CONTENT_DIR) {
  const dataDir = path.join(contentDir, 'data');
  if (!existsSync(dataDir)) {
    throw new Error(`Missing myjlpt-study content directory: ${dataDir}`);
  }

  const hasOldTree = [
    'vocab',
    'vocab-test2',
    'grammar',
    'moji-goi',
    'dokkai-books',
  ].some((name) => existsSync(path.join(dataDir, name)));
  if (!hasOldTree) {
    console.log('myjlpt-study content already normalized');
    return;
  }

  console.log('Normalizing myjlpt-study content...');
  const vocabQuizLessonIds = existsSync(
    path.join(dataDir, 'vocab-test2/index.json'),
  )
    ? new Set(await readJson(dataDir, 'vocab-test2/index.json'))
    : new Set();
  for (const set of BOOK_SETS) {
    await normalizeBookSet(dataDir, set, vocabQuizLessonIds);
  }
  await normalizeExams(dataDir);
  await normalizeReadingExams(dataDir);
  await normalizeListeningExams(dataDir);

  for (const name of OLD_DIRS) {
    await rm(path.join(dataDir, name), { recursive: true, force: true });
  }

  const leftoverExams = (await readdir(path.join(dataDir, 'exams'))).filter(
    (name) => name.endsWith('.json') && name !== 'index.json',
  );
  if (leftoverExams.length > 0) {
    throw new Error(`Unindexed exam files remain: ${leftoverExams.join(', ')}`);
  }

  console.log('Normalization complete.');
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  normalizeMyjlptStudy(process.argv[2]).catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
