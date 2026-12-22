#!/usr/bin/env node
/**
 * Scrape JLPT papers (vocabulary/grammar/reading) from jlptpracticetest.com.
 * N1-N3 are dated past papers; N4-N5 are numbered practice sets written by the
 * site. Both expose a Next.js RSC payload with answers, so no browser needed.
 *
 * Usage: node scripts/scrape-jlptpracticetest.mjs [--levels n5,n4,n3,n2]
 *
 * Output: prisma/content/jlpt-practice-tests/<level>/<YYYY-MM>.json for dated
 * papers and <level>/practice-<n>.json for numbered sets.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE = 'https://www.jlptpracticetest.com';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.resolve(HERE, '../prisma/content/jlpt-practice-tests');

const NUMBERED_LEVELS = new Set(['n4', 'n5']);
const formatDate = (date) => `${date.slice(0, 4)}-${date.slice(4, 6)}`;
const REQUEST_DELAY_MS = 1000;
const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

const args = process.argv.slice(2);
const levelsArg = args.includes('--levels')
  ? args[args.indexOf('--levels') + 1]
  : 'n5,n4,n3,n2';
const LEVELS = levelsArg.split(',').map((l) => l.trim().toLowerCase());

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchText(url, attempt = 1) {
  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent':
          'tacolearn-import-bot/1.0 (+https://github.com/tacolearn; seed data)',
        Accept: 'text/html',
      },
      signal: AbortSignal.timeout(30_000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.text();
  } catch (error) {
    if (attempt >= 3) throw error;
    await sleep(2000 * attempt);
    return fetchText(url, attempt + 1);
  }
}

/** Concatenate the RSC flight chunks embedded by Next.js. */
function flightPayload(html) {
  const chunks = [
    ...html.matchAll(/self\.__next_f\.push\(\[1,("(?:[^"\\]|\\.)*")\]\)/g),
  ];
  return chunks.map((m) => JSON.parse(m[1])).join('');
}

/**
 * Next.js flight stores long text as `<id>:T<hex byte length>,<text>` and
 * references it as `$<id>`. Resolve those references so passages are complete.
 */
function collectTextChunks(payload) {
  const chunks = new Map();
  const re = /(?:^|[^0-9a-zA-Z])([0-9a-f]{1,6}):T([0-9a-f]+),/g;
  const bytes = Buffer.from(payload, 'utf8');
  for (const match of payload.matchAll(re)) {
    const id = match[1];
    const byteLength = Number.parseInt(match[2], 16);
    const start = Buffer.byteLength(payload.slice(0, match.index + match[0].length));
    chunks.set(id, bytes.subarray(start, start + byteLength).toString('utf8'));
  }
  return chunks;
}

function resolveFlightRefs(value, chunks) {
  if (typeof value === 'string') {
    const ref = /^\$([0-9a-f]{1,6})$/.exec(value);
    return ref && chunks.has(ref[1]) ? chunks.get(ref[1]) : value;
  }
  if (Array.isArray(value)) return value.map((v) => resolveFlightRefs(v, chunks));
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [k, resolveFlightRefs(v, chunks)]),
    );
  }
  return value;
}

/** Extract one JSON object that follows `"key":` in the payload. */
function extractObjectAfter(payload, key) {
  const marker = `"${key}":`;
  const markerIndex = payload.indexOf(marker);
  if (markerIndex < 0) return null;
  const start = markerIndex + marker.length;
  if (payload[start] !== '{') return null;

  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let i = start; i < payload.length; i += 1) {
    const char = payload[i];
    if (inString) {
      if (escaped) escaped = false;
      else if (char === '\\') escaped = true;
      else if (char === '"') inString = false;
      continue;
    }
    if (char === '"') inString = true;
    else if (char === '{') depth += 1;
    else if (char === '}') {
      depth -= 1;
      if (depth === 0) {
        return JSON.parse(payload.slice(start, i + 1));
      }
    }
  }
  return null;
}

/** Convert the site's light markup to plain text, which is what the FE renders. */
function renderRich(text) {
  if (!text) return '';
  return text
    .replace(/\[\[br\]\]/g, '\n')
    .replace(/\[\[passage-break\]\]/g, '\n\n———\n\n')
    .replace(/\[\[blank\]\]/g, '（　）')
    .replace(/\[\[u\]\]|\[\[\/u\]\]/g, '')
    .replace(/\[\[b\]\]|\[\[\/b\]\]/g, '')
    .replace(/\[\[center\]\]|\[\[\/center\]\]/g, '')
    .replace(/\[\[align-right\]\]|\[\[\/align-right\]\]/g, '')
    .replace(/\[\[\/?[a-z0-9-]+\]\]/g, '')
    .replace(/<\s*(?:br|hr)\s*\/?>/gi, '\n')
    .replace(
      /<\s*\/?\s*(?:tbody|thead|tr|table|ul|ol|p|div|li|h[1-6])\b[^>]*>/gi,
      '\n',
    )
    .replace(/<\s*\/?\s*(?:td|th)\b[^>]*>/gi, ' | ')
    .replace(/<\s*\/?\s*(?:span|b|i|u|strong|em|font)\b[^>]*>/gi, '')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]{2,}/g, ' ');
}

function problemNumber(instruction) {
  const match = /(?:問題|もんだい)\s*([0-9０-９]+)/.exec(instruction ?? '');
  if (!match) return null;
  return Number.parseInt(match[1].replace(/[０-９]/g, (d) => '０１２３４５６７８９'.indexOf(d)), 10);
}

function classifySection(pageType, instruction, hasPassage) {
  const text = instruction ?? '';
  if (/読み方|漢字で書く/.test(text)) return 'KANJI';
  if (/★/.test(text)) return 'GRAMMAR';
  if (
    /文章全体|文書を読んで|文章を読んで/.test(text) &&
    /中に入る|に入る|に入れる/.test(text)
  ) {
    return 'GRAMMAR';
  }
  if (/文の\s*[（(]|次の文の|文の_/.test(text) && /入れる|入る/.test(text)) {
    return 'GRAMMAR';
  }
  if (/質問に答え|問いに答え|読んで/.test(text) && hasPassage) return 'READING';
  if (hasPassage && /文章/.test(text)) return 'READING';
  if (pageType === 'grammar') return hasPassage ? 'READING' : 'GRAMMAR';
  return 'VOCABULARY';
}

function classifySkill(section, instruction, readingIndex, problem, level) {
  const text = instruction ?? '';
  if (section === 'KANJI') {
    if (/読み方/.test(text)) return 'Kanji Reading';
    if (/漢字で書く/.test(text)) return 'Orthography';
    return 'Kanji Reading';
  }
  if (section === 'VOCABULARY') {
    if (/意味が最も近い/.test(text)) return 'Paraphrase';
    if (/使い方/.test(text)) return 'Usage';
    if (/に入れる|入れますか/.test(text)) return 'Contextual Word';
    return 'Word Meaning';
  }
  if (section === 'GRAMMAR') {
    if (/★/.test(text)) return 'Sentence Composition';
    if (/文章|文書|文章全体/.test(text)) return 'Text Grammar';
    return 'Sentence Grammar';
  }
  if (section === 'READING') {
    if (level === 'N2' && problem !== null && problem >= 10 && problem <= 14) {
      return (
        {
          10: 'Short Passage',
          11: 'Mid-size Passage',
          12: 'Mid-size Passage',
          13: 'Long Passage',
          14: 'Information Retrieval',
        }[problem] ?? 'Mid-size Passage'
      );
    }
    return (
      ['Short Passage', 'Mid-size Passage', 'Long Passage', 'Information Retrieval'][
        readingIndex
      ] ?? 'Mid-size Passage'
    );
  }
  return 'Reading Comprehension';
}

function normalizeTest(test, level) {
  const numbered = NUMBERED_LEVELS.has(level);
  const sections = test.sections.map((section) => ({
    type: section.type,
    sectionNumber: section.sectionNumber,
    totalQuestions:
      section.totalQuestions ??
      section.groups.reduce((sum, group) => sum + group.questions.length, 0),
    groups: section.groups.map((group) => ({
      instruction: group.instruction,
      passage: group.passage ? renderRich(group.passageHtml || group.passage) : null,
      questions: group.questions.map((question) => ({
        originalId: question.id,
        originalNumber: question.questionNumber,
        text: renderRich(question.textHtml || question.text),
        options: (question.options ?? []).map(renderRich),
        correctAnswer: question.correctAnswer,
        starOrder: question.starOrder ?? null,
      })),
    })),
  }));

  return {
    level: test.level,
    date: numbered ? String(test.date) : formatDate(test.date),
    year: numbered ? null : test.year,
    month: numbered ? null : test.month,
    kind: numbered ? 'numbered' : 'dated',
    sections,
  };
}

async function crawlSectionPage(url, level) {
  const html = await fetchText(url);
  const payload = flightPayload(html);
  const raw = extractObjectAfter(payload, 'initialTest');
  if (!raw) throw new Error(`No initialTest payload at ${url}`);
  return normalizeTest(resolveFlightRefs(raw, collectTextChunks(payload)), level);
}

async function sitemapIds(level) {
  const xml = await fetchText(`${SITE}/sitemap.xml`);
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  const ids = new Set();
  const pattern = NUMBERED_LEVELS.has(level)
    ? new RegExp(`^${SITE}/${level}/(\\d+)$`)
    : new RegExp(`^${SITE}/${level}/(\\d{6})(?:/|$)`);
  for (const url of urls) {
    const match = pattern.exec(url);
    if (match) ids.add(match[1]);
  }
  return [...ids].sort((a, b) =>
    NUMBERED_LEVELS.has(level) ? Number(a) - Number(b) : a.localeCompare(b),
  );
}

async function main() {
  console.log(`Scraping levels: ${LEVELS.join(', ')}`);

  const manifest = {
    source: SITE,
    scrapedAt: new Date().toISOString(),
    levels: {},
  };

  for (const level of LEVELS) {
    const numbered = NUMBERED_LEVELS.has(level);
    const ids = await sitemapIds(level);
    console.log(
      `\n${level.toUpperCase()}: ${ids.length} ${numbered ? 'numbered practice sets' : 'dated papers'}`,
    );
    const levelOut = path.join(OUT_DIR, level);
    await mkdir(levelOut, { recursive: true });

    const files = [];
    for (const [index, id] of ids.entries()) {
      const file = path.join(
        levelOut,
        numbered ? `practice-${id}.json` : `${formatDate(id)}.json`,
      );
      try {
        const existing = JSON.parse(await readFile(file, 'utf8'));
        if (
          existing?.questions?.length > 0 &&
          existing.totalQuestions === existing.questions.length
        ) {
          files.push(path.relative(OUT_DIR, file));
          console.log(
            `  [${index + 1}/${ids.length}] ${level}/${id}: cached (${existing.questions.length} questions)`,
          );
          continue;
        }
      } catch {
        // Not cached yet.
      }

      const urls = {
        vocabulary: `${SITE}/${level}/${id}/vocabulary`,
        grammar: `${SITE}/${level}/${id}/grammar`,
      };
      const startedAt = Date.now();
      const pages = [];
      for (const [sectionName, url] of Object.entries(urls)) {
        await sleep(REQUEST_DELAY_MS);
        const page = await crawlSectionPage(url, level);
        if (page.level.toLowerCase() !== level || page.date !== id) {
          throw new Error(
            `Payload mismatch at ${url}: ${page.level}/${page.date}`,
          );
        }
        pages.push({ sectionName, url, page });
      }

      const bySection = new Map();
      for (const { url, page } of pages) {
        for (const section of page.sections) {
          const existing = bySection.get(section.sectionNumber);
          if (existing && JSON.stringify(existing.groups) !== JSON.stringify(section.groups)) {
            throw new Error(
              `Section ${section.sectionNumber} differs between pages for ${level}/${id} (${url})`,
            );
          }
          bySection.set(section.sectionNumber, section);
        }
      }

      const sections = [...bySection.values()].sort(
        (a, b) => a.sectionNumber - b.sectionNumber,
      );
      const totalQuestions = sections.reduce(
        (sum, section) => sum + section.totalQuestions,
        0,
      );

      let order = 0;
      const questions = [];
      for (const section of sections) {
        let readingIndex = 0;
        for (const group of section.groups) {
          const problem = problemNumber(group.instruction);
          const sectionKind = classifySection(
            section.type,
            group.instruction,
            Boolean(group.passage),
          );
          const skill = classifySkill(
            sectionKind,
            group.instruction,
            readingIndex,
            problem,
            pages[0].page.level,
          );
          if (sectionKind === 'READING') readingIndex += 1;
          for (const question of group.questions) {
            order += 1;
            const answerIndex = question.correctAnswer - 1;
            if (!(answerIndex >= 0 && answerIndex < question.options.length)) {
              throw new Error(
                `Bad answer ${question.correctAnswer} for ${level}/${id} q${order}`,
              );
            }
            const content = group.passage
              ? `${group.passage}\n\n${question.text}`
              : question.text;
            questions.push({
              order,
              section: sectionKind,
              skill,
              instruction: group.instruction,
              problemNumber: problem,
              content,
              choices: question.options.map((text, i) => ({
                code: LETTERS[i],
                text,
              })),
              correctAnswerCode: LETTERS[answerIndex],
              starOrder: question.starOrder,
              sourceReference: `jlptpracticetest.com/${level}/${id} #${question.originalNumber}`,
            });
          }
        }
      }

      const doc = {
        source: SITE,
        level: pages[0].page.level,
        kind: pages[0].page.kind,
        date: id,
        year: pages[0].page.year,
        month: pages[0].page.month,
        totalQuestions,
        sourceUrls: Object.values(urls),
        questions,
      };
      const declaredQuestions = sections.reduce(
        (sum, section) => sum + section.groups.reduce((n, g) => n + g.questions.length, 0),
        0,
      );
      if (declaredQuestions !== totalQuestions) {
        throw new Error(
          `Question count mismatch for ${level}/${id}: declared ${totalQuestions}, parsed ${declaredQuestions}`,
        );
      }
      await writeFile(file, `${JSON.stringify(doc, null, 2)}\n`);
      files.push(path.relative(OUT_DIR, file));
      console.log(
        `  [${index + 1}/${ids.length}] ${level}/${id}: ${questions.length} questions in ${((Date.now() - startedAt) / 1000).toFixed(1)}s`,
      );
    }

    manifest.levels[level] = { papers: ids.length, files };
  }

  await writeFile(
    path.join(OUT_DIR, 'manifest.json'),
    `${JSON.stringify(manifest, null, 2)}\n`,
  );
  console.log(`\nDone. Content written to ${OUT_DIR}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
