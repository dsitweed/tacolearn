<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

[circleci-image]: https://img.shields.io/circleci/build/github/nestjs/nest/master?token=abc123def456
[circleci-url]: https://circleci.com/gh/nestjs/nest

  <p align="center">A progressive <a href="http://nodejs.org" target="_blank">Node.js</a> framework for building efficient and scalable server-side applications.</p>
    <p align="center">
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/v/@nestjs/core.svg" alt="NPM Version" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/l/@nestjs/core.svg" alt="Package License" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/dm/@nestjs/common.svg" alt="NPM Downloads" /></a>
<a href="https://circleci.com/gh/nestjs/nest" target="_blank"><img src="https://img.shields.io/circleci/build/github/nestjs/nest/master" alt="CircleCI" /></a>
<a href="https://discord.gg/G7Qnnhy" target="_blank"><img src="https://img.shields.io/badge/discord-online-brightgreen.svg" alt="Discord"/></a>
<a href="https://opencollective.com/nest#backer" target="_blank"><img src="https://opencollective.com/nest/backers/badge.svg" alt="Backers on Open Collective" /></a>
<a href="https://opencollective.com/nest#sponsor" target="_blank"><img src="https://opencollective.com/nest/sponsors/badge.svg" alt="Sponsors on Open Collective" /></a>
  <a href="https://paypal.me/kamilmysliwiec" target="_blank"><img src="https://img.shields.io/badge/Donate-PayPal-ff3f59.svg" alt="Donate us"/></a>
    <a href="https://opencollective.com/nest#sponsor"  target="_blank"><img src="https://img.shields.io/badge/Support%20us-Open%20Collective-41B883.svg" alt="Support us"></a>
  <a href="https://twitter.com/nestframework" target="_blank"><img src="https://img.shields.io/twitter/follow/nestframework.svg?style=social&label=Follow" alt="Follow us on Twitter"></a>
</p>
  <!--[![Backers on Open Collective](https://opencollective.com/nest/backers/badge.svg)](https://opencollective.com/nest#backer)
  [![Sponsors on Open Collective](https://opencollective.com/nest/sponsors/badge.svg)](https://opencollective.com/nest#sponsor)-->

## Description

[Nest](https://github.com/nestjs/nest) framework TypeScript starter repository.

## Project setup

```bash
$ pnpm install
```

## Compile and run the project

```bash
# development
$ pnpm run start

# watch mode
$ pnpm run start:dev

# production mode
$ pnpm run start:prod
```

## Run tests

```bash
# unit tests
$ pnpm run test

# e2e tests
$ pnpm run test:e2e

# test coverage
$ pnpm run test:cov
```

## Deployment

When you're ready to deploy your NestJS application to production, there are some key steps you can take to ensure it runs as efficiently as possible. Check out the [deployment documentation](https://docs.nestjs.com/deployment) for more information.

If you are looking for a cloud-based platform to deploy your NestJS application, check out [Mau](https://mau.nestjs.com), our official platform for deploying NestJS applications on AWS. Mau makes deployment straightforward and fast, requiring just a few simple steps:

```bash
$ pnpm install -g @nestjs/mau
$ mau deploy
```

With Mau, you can deploy your application in just a few clicks, allowing you to focus on building features rather than managing infrastructure.

## Work with prisma + pnpm
```bash
pnpm dlx prisma init
pnpm dlx prisma migrate dev --name init
pnpm dlx prisma generate
pnpm dlx prisma db seed
pnpm dlx prisma studio
pnpm dlx prisma migrate status
pnpm dlx prisma migrate deploy
pnpm dlx prisma migrate reset
```

`prisma db seed` imports only the scraped content below
(`prisma/seeds/import-*.ts`). It creates no demo users or classes; register
through the API instead.

### JLPT content scope

Only N3, N2 and N1 are supported. N4 and N5 are intentionally out of scope
until the product asks for them; their candidate sources are listed below but
no scraper targets them.

| Level | Status | Source | Content |
|---|---|---|---|
| N3 | supported | jlptpracticetest.com | vocabulary/kanji, grammar/reading |
| N2 | supported | jlptpracticetest.com | vocabulary/kanji, grammar/reading |
| N1 | supported | myjlpt-study.web.app | exams, vocab, grammar, moji-goi, reading, listening |
| N4 | not supported | - | - |
| N5 | not supported | - | - |

Neither pipeline copies listening audio. `jlptpracticetest.com` has no listening
section, and the MyJLPT bundle is imported as transcript-based questions.

### N3/N2 past papers (jlptpracticetest.com)

Scraped official-format N3/N2 papers live in
`prisma/content/jlpt-practice-tests/<level>/<YYYY-MM>.json`. The source is a
Next.js app; it embeds the complete question set (including correct answers) in
the server-rendered payload, so no browser automation or login is needed.

**Source shape**

- Sitemap: `https://www.jlptpracticetest.com/sitemap.xml`.
- Dated papers: `https://www.jlptpracticetest.com/<level>/<YYYYMM>`.
- Section pages: `.../<level>/<YYYYMM>/vocabulary` and
  `.../<level>/<YYYYMM>/grammar`.
- Current sitemap has 28 dated N3 papers and 29 dated N2 papers.
- The `grammar` page also contains the reading section. Each paper is stored
  once, with sections merged across the two pages.
- The same site exposes N1 vocabulary pages (44-45 questions, vocabulary plus
  grammar) but no N1 reading section. N1 is therefore sourced from MyJLPT, not
  from this scraper.

**How the scraper works** (`scripts/scrape-jlptpracticetest.mjs`)

1. Read `sitemap.xml` and collect `/<level>/<YYYYMM>` URLs for the requested
   levels (`--levels n3,n2` by default).
2. Fetch the vocabulary and grammar pages with a 1 s delay, a descriptive
   `User-Agent`, a 30 s timeout and 3 retries with backoff.
3. Concatenate the Next.js RSC chunks (`self.__next_f.push([1, "..."])`), then
   parse the JSON object after `"initialTest":`.
4. Resolve RSC text references: long strings are stored as
   `<id>:T<hex-byte-length>,<text>` and referenced as `$<id>`.
5. Sanitize the light HTML to plain text (block tags → newlines, cells → `|`,
   `[[br]]` → newline, entities decoded), then classify each group as
   `KANJI`, `VOCABULARY`, `GRAMMAR` or `READING` and assign a stable skill name.
6. Merge sections by `sectionNumber`, verify both pages agree, and number
   questions in exam order.

The crawl is resumable: an existing JSON file is reused only when
`questions.length === totalQuestions`. Delete a file to force a refetch.

**Stored JSON**

```text
prisma/content/jlpt-practice-tests/n3/2018-12.json
{
  "source": "https://www.jlptpracticetest.com",
  "level": "N3",
  "date": "2018-12",
  "year": 2018,
  "month": 12,
  "totalQuestions": 72,
  "sourceUrls": [
    "https://www.jlptpracticetest.com/n3/201812/vocabulary",
    "https://www.jlptpracticetest.com/n3/201812/grammar"
  ],
  "questions": [{
    "order": 1,
    "section": "KANJI",
    "skill": "Kanji Reading",
    "instruction": "問題1: ___の言葉の読み方として最もよいものを、1・2・3・4から一つ選びなさい。",
    "problemNumber": 1,
    "content": "息子は来年卒業します。",
    "choices": [
      { "code": "A", "text": "さつきょう" },
      { "code": "B", "text": "そつぎょう" },
      { "code": "C", "text": "そつきょう" },
      { "code": "D", "text": "さつぎょう" }
    ],
    "correctAnswerCode": "B",
    "starOrder": null,
    "sourceReference": "jlptpracticetest.com/n3/201812 #1"
  }]
}
```

Re-crawl (resumable, ~1 s between requests):

```bash
pnpm prisma:scrape:jlpt
# or a subset: node scripts/scrape-jlptpracticetest.mjs --levels n2
```

**Import**

```bash
pnpm prisma:import:jlpt
```

The importer is idempotent and uses deterministic ids:
`jlpt-pt-<level>-<YYYY-MM>` for the exam and `...-q001` for questions. It maps:

- `type: OFFICIAL`, title `JLPT N3 - 2018 December`, duration 155 min (N2) or
  140 min (N3), `isPublished: true`.
- `source: OFFICIAL_PAST_PAPER`, tags `jlpt`, level, `year-month`,
  `official-past-paper`.
- `questionType: MULTIPLE_CHOICE`, `difficulty: MEDIUM`, and an explanation of
  the form `Đáp án đúng: <choice text>`.
- Each paper runs in one transaction: upsert exam, delete questions no longer
  present, upsert current questions. Re-runs refresh only these rows.

### N1 content (myjlpt-study.web.app)

The public JSON of myjlpt-study.web.app (`/data/**`, ~23 MB) is mirrored into
`prisma/content/myjlpt-study/data/`. The site is static; Firebase is only used
for auth, so no cookies or tokens are required. The source is N1-only.

**How the scraper works** (`scripts/scrape-myjlpt-study.mjs`)

- Starts at `/data/manifest.json`, then follows the same file graph as the site
  bundle: `vocab/textbooks.json` → lessons → entries; `exams/index.json` →
  `exams/<id>.json`; `grammar/books.json` → grammars/lessons; `moji-goi/books`;
  `dokkai/exams.json` and `dokkai-books/*`; `listening/index.json`.
- Downloads JSON only, then `scripts/normalize-myjlpt-study.mjs` rewrites the
  tree into readable paths (UUID folders and `YYYYMM` dates are not kept).
  Media asset URLs go to `inventory.json` instead of being downloaded.
- Concurrency 6, 120 ms delay, 4 attempts, 60 s timeout. Optional 404s are
  recorded as `optionalMissing`, not treated as failures.
- Output: `prisma/content/myjlpt-study/data/**` plus
  `prisma/content/myjlpt-study/inventory.json` (counts, bytes, missing files,
  asset references).

Normalized layout:

```text
data/
  manifest.json
  vocabulary-books/books.json + <book-slug>/{lessons.json,lesson-NN.json}
  grammar-books/books.json + <book-slug>/{lessons.json,grammar-points.json,lesson-NN.json}
  question-books/books.json + <book-slug>/{lessons.json,lesson-NN.json}
  reading-books/books.json + <book-slug>/{sections.json,<section>.json}
  exams/index.json + exams/<level>/{vocabulary,grammar}/<YYYY-MM>.json
  reading-exams/index.json + reading-exams/<level>/<YYYY-MM>/mondai-NN.json
  listening-exams/index.json + listening-exams/<level>/<YYYY-MM>.json
```

Each index entry carries `file`; each book carries `directory`.

Re-crawl (no auth/cookies needed):

```bash
pnpm prisma:scrape:myjlpt
```

**Import**

```bash
pnpm prisma:import:myjlpt
```

Every row gets a deterministic `mjl-` id, so re-running refreshes imported
content without touching the other imported rows. The
importer maps textbooks → `Vocabulary`/`Lesson`, grammar books →
`GrammarPoint`/`Lesson`, moji-goi word cards → `Vocabulary`, and every exam,
lesson question, reading passage and listening transcript → `Exam`/`Question`.

### N4/N5 sources (evaluated, not scraped)

No scraper targets N4/N5. These were checked while looking for sources; keep
them as future options, not as an invitation to crawl:

| Source | Levels | What it has | Blocker |
|---|---|---|---|
| `okjlpt.com/en/n4/papers`, `/en/n5/papers` | N4, N5 | full free papers | `robots.txt` disallows `/try` and exam routes |
| `trilu.edu.vn/de-thi-jlpt/n4`, `/n5` | N4, N5 | Vietnamese papers with answers | answers need an account; robots blocks AI agents |
| `nihonez.com/jlpt-n5-test`, `HosnainRafi/jlpt-n5-resource-pack` | N5 | 9 tests / 719 structured questions with answers | N5 out of scope; copyright belongs to source |
| `5Mcv4He/jlpt-freq` | N1-N5 | 158 sessions (1992-2023); N4 23 sessions (43% answers), N5 10 (20%) | raw text, no choices; not exam-ready |
| `kosei.vn`, `jlpt247.com` | N4, N5 | Vietnamese posts + Google Drive PDFs/answers | PDF parsing/OCR required |
| `migii.net` | N5 | 6 PDFs on Google Drive | PDF parsing required |
| `minnanihongo.com` | N4, N5 | 5 free mocks each | answers hidden from guests |
| `jlpt.jp/e/samples/sampleindex.html` | all | official sample questions + practice workbook | legally cleanest; site is sometimes under maintenance |

JLPT does not publish full past papers. Every "past paper" above is a
reconstruction/scan, so check licensing before importing into a commercial
product. The official practice workbook is the safest fallback if N4/N5 become
required.

## Logic tạo room và upload ảnh
https://chatgpt.com/s/t_6a85c59fd5d08191b3b801139cdb6a63

## Muốn lên Senior thì học gì 
https://chatgpt.com/s/t_6a85d1527530819197f2153d7ee152c2

## Resources

Check out a few resources that may come in handy when working with NestJS:

- Visit the [NestJS Documentation](https://docs.nestjs.com) to learn more about the framework.
- For questions and support, please visit our [Discord channel](https://discord.gg/G7Qnnhy).
- To dive deeper and get more hands-on experience, check out our official video [courses](https://courses.nestjs.com/).
- Deploy your application to AWS with the help of [NestJS Mau](https://mau.nestjs.com) in just a few clicks.
- Visualize your application graph and interact with the NestJS application in real-time using [NestJS Devtools](https://devtools.nestjs.com).
- Need help with your project (part-time to full-time)? Check out our official [enterprise support](https://enterprise.nestjs.com).
- To stay in the loop and get updates, follow us on [X](https://x.com/nestframework) and [LinkedIn](https://linkedin.com/company/nestjs).
- Looking for a job, or have a job to offer? Check out our official [Jobs board](https://jobs.nestjs.com).

## Support

Nest is an MIT-licensed open source project. It can grow thanks to the sponsors and support by the amazing backers. If you'd like to join them, please [read more here](https://docs.nestjs.com/support).

## Stay in touch

- Author - [Kamil Myśliwiec](https://twitter.com/kammysliwiec)
- Website - [https://nestjs.com](https://nestjs.com/)
- Twitter - [@nestframework](https://twitter.com/nestframework)

## License

Nest is [MIT licensed](https://github.com/nestjs/nest/blob/master/LICENSE).
