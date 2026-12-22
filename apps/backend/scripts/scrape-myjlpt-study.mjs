#!/usr/bin/env node
/**
 * Scrape every content JSON published by https://myjlpt-study.web.app.
 *
 * The site is a static Next.js app: all content lives under `/data/**` as JSON
 * (index/manifest + one file per exam/lesson/section). Firebase is only used
 * for auth/user state, so no browser session or token is required.
 *
 * Usage: node scripts/scrape-myjlpt-study.mjs [--concurrency 6] [--delay 120]
 *
 * Output: prisma/content/myjlpt-study/data/ with stable, readable paths
 *         (see normalize-myjlpt-study.mjs) + inventory.json
 *
 * The file set mirrors the fetchers in the site bundle:
 *   /data/manifest.json
 *   /data/vocab/textbooks.json                 -> /data/vocab/{book}/lessons.json
 *                                              -> /data/vocab/{book}/{lesson}.json
 *   /data/vocab-test2/index.json               -> /data/vocab-test2/{lesson}.json
 *   /data/exams/index.json                     -> /data/exams/{exam}.json
 *   /data/grammar/books.json                   -> .../grammars.json
 *                                              -> .../lessons.json
 *                                              -> .../lesson/{lesson}.json
 *   /data/moji-goi/books.json                  -> .../lessons.json (optional groups.json, index.json)
 *                                              -> .../lesson/{lesson}.json
 *   /data/dokkai/exams.json                    -> /data/dokkai/{exam}.json
 *   /data/dokkai-books/books.json              -> .../sections.json
 *                                              -> .../{section}.json
 *   /data/listening/index.json                 -> /data/listening/{exam}.json
 */
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { normalizeMyjlptStudy } from './normalize-myjlpt-study.mjs';

const SITE = 'https://myjlpt-study.web.app';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.resolve(HERE, '../prisma/content/myjlpt-study');

const args = process.argv.slice(2);
const argValue = (name, fallback) => {
  const index = args.indexOf(name);
  return index >= 0 ? args[index + 1] : fallback;
};
const CONCURRENCY = Number(argValue('--concurrency', '6'));
const DELAY_MS = Number(argValue('--delay', '120'));

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const stats = { downloaded: 0, bytes: 0, missing: [] };
const assetRefs = new Set();
const MEDIA_RE =
  /\.(mp3|m4a|wav|ogg|webm|mp4|png|jpe?g|webp|gif|svg|pdf|zip)(\?|$)/i;

async function fetchJson(relativePath, { optional = false } = {}) {
  const url = `${SITE}/data/${relativePath}`;
  const localPath = path.join(OUT_DIR, 'data', relativePath);
  let lastError;
  for (let attempt = 1; attempt <= 4; attempt += 1) {
    try {
      const response = await fetch(url, {
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(60_000),
      });
      if (response.status === 404 && optional) return null;
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const text = await response.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch {
        throw new Error(`non-JSON body (${text.slice(0, 40)})`);
      }
      await mkdir(path.dirname(localPath), { recursive: true });
      await writeFile(localPath, JSON.stringify(data, null, 2));
      stats.downloaded += 1;
      stats.bytes += Buffer.byteLength(text);
      collectAssets(data);
      await sleep(DELAY_MS);
      return data;
    } catch (error) {
      lastError = error;
      if (attempt < 4) await sleep(attempt * 500);
    }
  }
  if (optional) {
    stats.missing.push(relativePath);
    return null;
  }
  throw new Error(`Failed ${relativePath}: ${lastError?.message ?? lastError}`);
}

function collectAssets(value) {
  if (typeof value === 'string') {
    if (/^https?:\/\//.test(value) && !value.startsWith(SITE)) {
      if (MEDIA_RE.test(value)) assetRefs.add(value);
      return;
    }
    if (MEDIA_RE.test(value) && !value.startsWith('data:')) {
      assetRefs.add(value.startsWith('/') ? `${SITE}${value}` : value);
    }
    return;
  }
  if (Array.isArray(value)) {
    for (const item of value) collectAssets(item);
    return;
  }
  if (value && typeof value === 'object') {
    for (const item of Object.values(value)) collectAssets(item);
  }
}

async function pooled(items, worker) {
  const queue = [...items];
  const results = [];
  const workers = Array.from(
    { length: Math.min(CONCURRENCY, queue.length) },
    async () => {
      while (queue.length > 0) {
        const item = queue.shift();
        results.push(await worker(item));
      }
    },
  );
  await Promise.all(workers);
  return results;
}

async function main() {
  console.log(`Scraping ${SITE} -> ${OUT_DIR}`);
  const manifest = await fetchJson('manifest.json');
  console.log(
    `Manifest contentVersion=${manifest.contentVersion} generatedAt=${manifest.generatedAt}`,
  );

  // Vocabulary textbooks: book list -> lessons -> vocab entries.
  const textbooks = await fetchJson('vocab/textbooks.json');
  const vocabBooks = await pooled(textbooks, async (book) => {
    const lessons = await fetchJson(`vocab/${book.id}/lessons.json`);
    const files = await pooled(lessons, (lesson) =>
      fetchJson(`vocab/${book.id}/${lesson.id}.json`),
    );
    return files.reduce((sum, entries) => sum + (entries?.length ?? 0), 0);
  });
  console.log(
    `VOCAB: ${textbooks.length} textbooks, ${vocabBooks.reduce((a, b) => a + b, 0)} entries`,
  );

  // Vocabulary quizzes keyed by source lesson id.
  const vocabQuizLessons = await fetchJson('vocab-test2/index.json');
  const vocabQuizFiles = await pooled(vocabQuizLessons, (lessonId) =>
    fetchJson(`vocab-test2/${lessonId}.json`, { optional: true }),
  );
  const vocabQuizQuestions = vocabQuizFiles.reduce(
    (sum, questions) => sum + (questions?.length ?? 0),
    0,
  );
  await fetchJson('vocab-test2/counts.json', { optional: true });
  console.log(
    `VOCAB-TEST2: ${vocabQuizLessons.length} lessons, ${vocabQuizQuestions} questions`,
  );

  // Exams: metadata list -> questions per exam.
  const exams = await fetchJson('exams/index.json');
  await Promise.all(
    exams.map((exam) => fetchJson(`exams/${exam.id}.json`, { optional: true })),
  );
  console.log(`EXAMS: ${exams.length}`);

  // Grammar: 2 kinds (flat grammar list or lesson-based with questions).
  const grammarBooks = await fetchJson('grammar/books.json');
  for (const book of grammarBooks) {
    await fetchJson(`grammar/${book.id}/grammars.json`, { optional: true });
    const lessons = await fetchJson(`grammar/${book.id}/lessons.json`, {
      optional: true,
    });
    if (lessons?.length) {
      await pooled(lessons, (lesson) =>
        fetchJson(`grammar/${book.id}/lesson/${lesson.id}.json`, {
          optional: true,
        }),
      );
    }
  }
  console.log(`GRAMMAR: ${grammarBooks.length} books`);

  // Moji-goi (文字・語彙・文法 practice question sets).
  const mojiBooks = await fetchJson('moji-goi/books.json');
  for (const book of mojiBooks) {
    await fetchJson(`moji-goi/${book.id}/groups.json`, { optional: true });
    await fetchJson(`moji-goi/${book.id}/index.json`, { optional: true });
    const lessons = await fetchJson(`moji-goi/${book.id}/lessons.json`);
    await pooled(lessons, (lesson) =>
      fetchJson(`moji-goi/${book.id}/lesson/${lesson.id}.json`, {
        optional: true,
      }),
    );
  }
  console.log(`MOJI-GOI: ${mojiBooks.length} books`);

  // Dokkai past papers.
  const dokkaiExams = await fetchJson('dokkai/exams.json');
  await pooled(dokkaiExams, (exam) =>
    fetchJson(`dokkai/${exam.id}.json`, { optional: true }),
  );
  console.log(`DOKKAI: ${dokkaiExams.length} exams`);

  // Dokkai reference book: books -> section groups -> section files.
  const dokkaiBooks = await fetchJson('dokkai-books/books.json');
  for (const book of dokkaiBooks) {
    const groups = await fetchJson(`dokkai-books/${book.id}/sections.json`);
    const sections = groups.flatMap((group) => group.sections ?? []);
    await pooled(sections, (section) =>
      fetchJson(`dokkai-books/${book.id}/${section.id}.json`),
    );
    console.log(
      `DOKKAI-BOOK ${book.id}: ${groups.length} groups, ${sections.length} sections`,
    );
  }

  // Listening transcripts.
  const listeningExams = await fetchJson('listening/index.json');
  await pooled(listeningExams, (exam) =>
    fetchJson(`listening/${exam.id}.json`),
  );
  console.log(`LISTENING: ${listeningExams.length} exams`);

  await normalizeMyjlptStudy(OUT_DIR);

  const inventory = {
    source: SITE,
    scrapedAt: new Date().toISOString(),
    manifest,
    counts: {
      textbooks: textbooks.length,
      vocabLessons: vocabBooks.reduce((a, b) => a + b, 0),
      vocabQuizLessons: vocabQuizLessons.length,
      vocabQuizQuestions,
      exams: exams.length,
      grammarBooks: grammarBooks.length,
      mojiGoiBooks: mojiBooks.length,
      dokkaiExams: dokkaiExams.length,
      dokkaiBooks: dokkaiBooks.length,
      listeningExams: listeningExams.length,
    },
    files: stats.downloaded,
    bytes: stats.bytes,
    optionalMissing: stats.missing,
    assetRefs: [...assetRefs].sort(),
  };
  await writeFile(
    path.join(OUT_DIR, 'inventory.json'),
    JSON.stringify(inventory, null, 2),
  );
  console.log(
    `\nDone: ${stats.downloaded} JSON files, ${(stats.bytes / 1e6).toFixed(1)} MB, ${assetRefs.size} asset refs`,
  );
  if (stats.missing.length) {
    console.log(`Optional files missing: ${stats.missing.join(', ')}`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
