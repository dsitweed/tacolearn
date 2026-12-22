import { expect, test } from '@playwright/test';

const API_ORIGIN =
  process.env.PLAYWRIGHT_API_ORIGIN ??
  `http://localhost:${process.env.PLAYWRIGHT_BACKEND_PORT ?? 3005}`;

interface BookSummary {
  id: string;
  title: string;
  kind: string;
  vocabularyCount: number;
  questionCount: number;
}

interface BookLesson {
  id: string;
  title: string;
  questionCount: number;
  vocabularyCount: number;
}

interface LessonQuestion {
  choices: { code: string; text: string }[];
}

interface LessonDetail {
  questions: LessonQuestion[];
}

test('member browses books, practices a lesson, and reviews flashcards', async ({
  page,
  request,
}) => {
  const email = `library-${Date.now()}@example.com`;
  const password = 'Harness123';

  const registered = await request.post(`${API_ORIGIN}/api/v1/auth/register`, {
    data: {
      email,
      password,
      role: 'STUDENT',
      firstName: 'Library',
      lastName: `E2E ${Date.now()}`,
      phone: '0901234567',
      dateOfBirth: '1995-05-15',
      occupation: 'Tester',
      workplace: 'Harness',
    },
  });
  expect(registered.status(), await registered.text()).toBe(201);

  const login = await request.post(`${API_ORIGIN}/api/v1/auth/login`, {
    data: { email, password },
  });
  expect(login.status(), await login.text()).toBe(200);
  await page.context().addCookies((await request.storageState()).cookies);

  const booksResponse = await page.request.get(
    `${API_ORIGIN}/api/v1/content/books`,
  );
  expect(booksResponse.status()).toBe(200);
  const { data: books } = (await booksResponse.json()) as {
    data: BookSummary[];
  };

  const practiceBook = books.find((book) => book.questionCount > 0);
  expect(practiceBook, 'seeded practice book').toBeTruthy();

  await page.goto('/dashboard/library');
  await expect(
    page.getByRole('heading', { name: /Thư viện từ vựng, Kanji/ }),
  ).toBeVisible();
  await expect(page.getByText(practiceBook!.title).first()).toBeVisible();

  const detailResponse = await page.request.get(
    `${API_ORIGIN}/api/v1/content/books/${practiceBook!.id}`,
  );
  expect(detailResponse.status()).toBe(200);
  const { data: bookDetail } = (await detailResponse.json()) as {
    data: { lessons: BookLesson[] };
  };
  const { lessons } = bookDetail;
  const practiceLesson = lessons.find((lesson) => lesson.questionCount > 0);
  expect(practiceLesson, 'seeded practice lesson').toBeTruthy();

  const lessonResponse = await page.request.get(
    `${API_ORIGIN}/api/v1/content/lessons/${practiceLesson!.id}`,
  );
  expect(lessonResponse.status()).toBe(200);
  const { data: lesson } = (await lessonResponse.json()) as {
    data: LessonDetail;
  };
  const firstChoice = lesson.questions[0]?.choices[0];
  expect(firstChoice, 'lesson has a multiple-choice question').toBeTruthy();

  await page.goto(
    `/dashboard/library/${practiceBook!.id}/lessons/${practiceLesson!.id}`,
  );
  await expect(
    page.getByRole('heading', { name: practiceLesson!.title }),
  ).toBeVisible();

  const escapeRegExp = (value: string) =>
    value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  await page
    .getByRole('button', {
      name: new RegExp(escapeRegExp(firstChoice!.text)),
    })
    .first()
    .click();
  await page.getByRole('button', { name: 'Nộp bài' }).first().click();
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'Nộp bài' })
    .click();

  await expect(
    page.getByText('Hoàn thành bài luyện', { exact: true }),
  ).toBeVisible();
  await expect(page.getByText(/Đúng \d+/)).toBeVisible();

  const vocabularyBook = books.find((book) => book.vocabularyCount > 0);
  expect(vocabularyBook, 'seeded vocabulary book').toBeTruthy();

  await page.goto(`/dashboard/library/${vocabularyBook!.id}`);
  await page
    .getByRole('link', { name: /Flashcard theo sách/ })
    .first()
    .click();
  await expect(page.getByText(/Thẻ 1 \/ \d+/)).toBeVisible();

  await page.getByRole('button', { name: /Xem đáp án/ }).click();
  await expect(
    page.getByRole('button', { name: /Đã nhớ/ }),
  ).toBeVisible();
  await page.getByRole('button', { name: /Đã nhớ/ }).click();
  await expect(
    page.getByRole('button', { name: /Xem đáp án|Chưa nhớ/ }),
  ).toBeVisible();
});
