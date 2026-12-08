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
  });
});
