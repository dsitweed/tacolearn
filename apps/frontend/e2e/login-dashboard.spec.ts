import { expect, test } from '@playwright/test';

const API_ORIGIN =
  process.env.PLAYWRIGHT_API_ORIGIN ??
  `http://localhost:${process.env.PLAYWRIGHT_BACKEND_PORT ?? 3005}`;

/**
 * The login page only offers Google, so the credential flow is driven through
 * the same `/auth/register` + `/auth/login` endpoints the UI calls. Cookies
 * are then transplanted into the browser context, which is exactly the state
 * the Google callback leaves behind.
 */
test('registered student logs in and reaches the dashboard', async ({
  page,
  request,
}) => {
  const email = `playwright-${Date.now()}@example.com`;
  const password = 'Harness123';

  const registered = await request.post(
    `${API_ORIGIN}/api/v1/auth/register`,
    {
      data: {
        email,
        password,
        role: 'STUDENT',
        firstName: 'Playwright',
        lastName: `E2E ${Date.now()}`,
        phone: '0901234567',
        dateOfBirth: '1995-05-15',
        occupation: 'Tester',
        workplace: 'Harness',
      },
    },
  );
  expect(registered.status(), await registered.text()).toBe(201);

  const login = await request.post(`${API_ORIGIN}/api/v1/auth/login`, {
    data: { email, password },
  });
  expect(login.status(), await login.text()).toBe(200);

  const storage = await request.storageState();
  expect(storage.cookies.map((cookie) => cookie.name)).toEqual(
    expect.arrayContaining(['accessToken', 'refreshToken']),
  );
  await page.context().addCookies(storage.cookies);

  await page.goto('/dashboard');

  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(
    page.getByRole('heading', { name: /Chào mừng trở lại/ }),
  ).toBeVisible();
});
