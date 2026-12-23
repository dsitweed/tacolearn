import type { INestApplication } from '@nestjs/common';
import type { Server } from 'http';
import request from 'supertest';

import { PrismaService } from '../src/core/prisma/prisma.service';
import { createTestApp } from './support/app';

type Envelope<T> = {
  statusCode: number;
  message: string;
  data: T;
};

describe('API harness (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let server: Server;

  beforeAll(async () => {
    ({ app, prisma } = await createTestApp());
    server = app.getHttpServer() as Server;
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /api/v1 returns the enveloped health payload', async () => {
    const response = await request(server).get('/api/v1').expect(200);

    expect(response.body).toEqual({
      statusCode: 200,
      message: 'Success',
      data: 'Hello world!',
    });
  });

  it('rejects an unauthenticated request to a guarded route', async () => {
    await request(server).get('/api/v1/users/me').expect(401);
  });

  it('registers a user, logs in, reads the profile, and persists an update', async () => {
    const email = `harness-${Date.now()}@example.com`;
    const password = 'Harness123';
    const registeredProfile = {
      firstName: 'Harness',
      lastName: `E2E ${Date.now()}`,
    };

    await request(server)
      .post('/api/v1/auth/register')
      .send({
        email,
        password,
        role: 'STUDENT',
        ...registeredProfile,
        phone: '0901234567',
        dateOfBirth: '1995-05-15',
        occupation: 'Tester',
        workplace: 'Harness',
      })
      .expect(201);

    const agent = request.agent(server);
    const login = await agent
      .post('/api/v1/auth/login')
      .send({ email, password })
      .expect(200);

    const loginBody = login.body as Envelope<{
      user: { id: string; email: string; role: string };
    }>;
    expect(loginBody.data.user.email).toBe(email);
    expect(loginBody.data.user.role).toBe('STUDENT');
    expect(login.headers['set-cookie']).toEqual(
      expect.arrayContaining([
        expect.stringContaining('accessToken='),
        expect.stringContaining('refreshToken='),
      ]),
    );

    const me = await agent.get('/api/v1/users/me').expect(200);
    const meBody = me.body as Envelope<{
      id: string;
      email: string;
      profile: { firstName: string; lastName: string };
    }>;
    expect(meBody.data.email).toBe(email);
    expect(meBody.data.profile.firstName).toBe(registeredProfile.firstName);
    expect(meBody.data.profile.lastName).toBe(registeredProfile.lastName);

    const updatedProfile = {
      firstName: 'Harness',
      lastName: `E2E ${Date.now()}`,
    };

    const patched = await agent
      .patch('/api/v1/users/me')
      .send(updatedProfile)
      .expect(200);
    const patchedBody = patched.body as Envelope<{
      id: string;
      profile: { firstName: string; lastName: string };
    }>;
    expect(patchedBody.data.profile.firstName).toBe(updatedProfile.firstName);
    expect(patchedBody.data.profile.lastName).toBe(updatedProfile.lastName);

    const stored = await prisma.user.findUnique({
      where: { id: meBody.data.id },
      include: { profile: true },
    });
    expect(stored?.profile?.firstName).toBe(updatedProfile.firstName);
    expect(stored?.profile?.lastName).toBe(updatedProfile.lastName);

    expect(
      await prisma.studentProfile.findUnique({
        where: { userId: meBody.data.id },
      }),
    ).not.toBeNull();
  });

  it('lists books, practises a lesson, and records a flashcard review', async () => {
    const email = `content-${Date.now()}@example.com`;
    const password = 'Harness123';

    await request(server)
      .post('/api/v1/auth/register')
      .send({
        email,
        password,
        role: 'STUDENT',
        firstName: 'Content',
        lastName: 'Harness',
        phone: '0901234567',
        dateOfBirth: '1995-05-15',
        occupation: 'Tester',
        workplace: 'Harness',
      })
      .expect(201);

    const agent = request.agent(server);
    await agent
      .post('/api/v1/auth/login')
      .send({ email, password })
      .expect(200);

    const booksResponse = await agent
      .get('/api/v1/content/books?level=N1')
      .expect(200);
    const books = (booksResponse.body as Envelope<BookSummary[]>).data;
    expect(books.length).toBeGreaterThan(0);

    const practiceBook = books.find(
      (book) => book.kind === 'PRACTICE' && book.questionCount > 0,
    );
    expect(practiceBook).toBeDefined();
    if (!practiceBook) {
      throw new Error('Seeded practice book missing');
    }

    const bookResponse = await agent
      .get(`/api/v1/content/books/${practiceBook.id}`)
      .expect(200);
    const book = (bookResponse.body as Envelope<BookDetail>).data;
    const practiseLesson = book.lessons.find(
      (lesson) => lesson.questionCount > 0,
    );
    expect(practiseLesson).toBeDefined();
    if (!practiseLesson) {
      throw new Error('Seeded practice lesson missing');
    }

    const lessonResponse = await agent
      .get(`/api/v1/content/lessons/${practiseLesson.id}`)
      .expect(200);
    const lesson = (lessonResponse.body as Envelope<LessonDetail>).data;
    expect(lesson.questions.length).toBeGreaterThan(0);
    expect(lesson.questions[0]).not.toHaveProperty('correctAnswerCode');

    const firstQuestion = lesson.questions[0];
    const submitResponse = await agent
      .post(`/api/v1/content/lessons/${lesson.id}/submit`)
      .send({
        answers: [
          {
            questionId: firstQuestion.id,
            selectedAnswer: firstQuestion.choices[0].code,
          },
        ],
        timeSpent: 30,
      })
      .expect(201);
    const submitted = (
      submitResponse.body as Envelope<{
        sessionId: string;
        totalQuestions: number;
        answeredCount: number;
      }>
    ).data;
    expect(submitted.totalQuestions).toBe(lesson.questions.length);
    expect(submitted.answeredCount).toBe(1);

    const sessionResponse = await agent
      .get(`/api/v1/content/lessons/sessions/${submitted.sessionId}`)
      .expect(200);
    const session = (
      sessionResponse.body as Envelope<{
        lessonId: string;
        results: unknown[];
      }>
    ).data;
    expect(session.lessonId).toBe(lesson.id);
    expect(session.results).toHaveLength(lesson.questions.length);

    const vocabularyBook = books.find((item) => item.kind === 'VOCABULARY');
    expect(vocabularyBook).toBeDefined();
    if (!vocabularyBook) {
      throw new Error('Seeded vocabulary book missing');
    }

    const deckResponse = await agent
      .get(
        `/api/v1/content/flashcards?bookId=${vocabularyBook.id}&kind=VOCABULARY&limit=2`,
      )
      .expect(200);
    const deck = (
      deckResponse.body as Envelope<{
        cards: Array<{ contentId: string; front: string; known: boolean }>;
      }>
    ).data;
    expect(deck.cards).toHaveLength(2);
    expect(deck.cards[0].front.length).toBeGreaterThan(0);

    await agent
      .post('/api/v1/content/flashcards/review')
      .send({
        contentType: 'VOCABULARY',
        contentId: deck.cards[0].contentId,
        known: true,
      })
      .expect(201);

    const reviewedResponse = await agent
      .get(
        `/api/v1/content/flashcards?bookId=${vocabularyBook.id}&kind=VOCABULARY&limit=2`,
      )
      .expect(200);
    const reviewed = (
      reviewedResponse.body as Envelope<{
        cards: Array<{ contentId: string; known: boolean }>;
      }>
    ).data;
    expect(
      reviewed.cards.find((card) => card.contentId === deck.cards[0].contentId)
        ?.known,
    ).toBe(true);
  });

  it('returns random practice questions and keeps accurate practice counts', async () => {
    const email = `practice-${Date.now()}@example.com`;
    const password = 'Harness123';

    await request(server)
      .post('/api/v1/auth/register')
      .send({
        email,
        password,
        role: 'STUDENT',
        firstName: 'Practice',
        lastName: 'Harness',
        phone: '0901234567',
        dateOfBirth: '1995-05-15',
        occupation: 'Tester',
        workplace: 'Harness',
      })
      .expect(201);

    const agent = request.agent(server);
    await agent
      .post('/api/v1/auth/login')
      .send({ email, password })
      .expect(200);

    const randomResponse = await agent
      .get('/api/v1/questions/random')
      .query({ level: 'N1', section: 'VOCABULARY', count: 3 })
      .expect(200);
    const questions = (randomResponse.body as Envelope<PracticeQuestion[]>)
      .data;
    expect(questions).toHaveLength(3);

    const sessionResponse = await agent
      .post('/api/v1/practice/sessions')
      .send({
        sessionType: 'MIXED',
        jlptLevel: 'N1',
        skill: 'VOCABULARY',
        totalQuestions: questions.length,
        questionIds: questions.map((question) => question.id),
      })
      .expect(201);
    const session = (sessionResponse.body as Envelope<{ id: string }>).data;

    const first = questions[0];
    const second = questions[1];
    const wrongAnswer =
      second.choices.find((choice) => choice.code !== second.correctAnswerCode)
        ?.code ?? 'WRONG';

    await agent
      .post(`/api/v1/practice/sessions/${session.id}/answers`)
      .send({
        questionId: first.id,
        answerCode: first.correctAnswerCode,
        timeSpentSeconds: 5,
      })
      .expect(201);

    await agent
      .post(`/api/v1/practice/sessions/${session.id}/answers`)
      .send({
        questionId: second.id,
        answerCode: wrongAnswer,
        timeSpentSeconds: 7,
      })
      .expect(201);

    const detailResponse = await agent
      .get(`/api/v1/practice/sessions/${session.id}`)
      .expect(200);
    const detail = (
      detailResponse.body as Envelope<{
        questionsCompleted: number;
        correctAnswers: number;
        attempts: unknown[];
      }>
    ).data;
    expect(detail.questionsCompleted).toBe(2);
    expect(detail.correctAnswers).toBe(1);
    expect(detail.attempts).toHaveLength(3);

    const completedResponse = await agent
      .post(`/api/v1/practice/sessions/${session.id}/complete`)
      .expect(201);
    const completed = (
      completedResponse.body as Envelope<{
        status: string;
        totalTimeSeconds: number | null;
      }>
    ).data;
    expect(completed.status).toBe('COMPLETED');
    expect(completed.totalTimeSeconds).not.toBeNull();
    expect(completed.totalTimeSeconds).toBeGreaterThanOrEqual(0);

    const completedAgain = await agent
      .post(`/api/v1/practice/sessions/${session.id}/complete`)
      .expect(201);
    expect(
      (completedAgain.body as Envelope<{ status: string }>).data.status,
    ).toBe('COMPLETED');

    const resultsResponse = await agent
      .get(`/api/v1/practice/sessions/${session.id}/results`)
      .expect(200);
    const results = (
      resultsResponse.body as Envelope<{
        correctAnswers: number;
        totalQuestions: number;
        accuracy: number;
      }>
    ).data;
    expect(results.correctAnswers).toBe(1);
    expect(results.totalQuestions).toBe(3);
    expect(results.accuracy).toBe(33);
  });
});

type BookSummary = {
  id: string;
  kind: string;
  questionCount: number;
};

type BookDetail = {
  lessons: Array<{ id: string; questionCount: number }>;
};

type PracticeQuestion = {
  id: string;
  correctAnswerCode: string;
  choices: Array<{ code: string; text: string }>;
};

type LessonDetail = {
  id: string;
  questions: Array<{
    id: string;
    choices: Array<{ code: string; text: string }>;
  }>;
};
