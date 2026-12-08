import { defineConfig, devices } from '@playwright/test';

const frontendPort = Number(process.env.PLAYWRIGHT_FRONTEND_PORT ?? 3000);
const backendPort = Number(process.env.PLAYWRIGHT_BACKEND_PORT ?? 3005);

const frontendUrl = `http://localhost:${frontendPort}`;
const backendUrl = `http://localhost:${backendPort}`;

/**
 * The harness owns the database: `tools/harness/verify.sh frontend` creates a
 * throwaway Postgres, migrates, seeds, then runs this config. Playwright only
 * starts the two apps against that database.
 */
export default defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI
    ? [['github'], ['html', { open: 'never' }]]
    : [['list']],
  use: {
    baseURL: frontendUrl,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: [
    {
      command: 'pnpm --dir ../backend run start',
      url: `${backendUrl}/api/v1`,
      reuseExistingServer: false,
      timeout: 180_000,
      env: {
        APP_PORT: String(backendPort),
        APP_URL: backendUrl,
        FRONTEND_URL: frontendUrl,
      },
    },
    {
      command: 'pnpm exec next dev --turbopack',
      url: frontendUrl,
      reuseExistingServer: false,
      timeout: 180_000,
      env: {
        PORT: String(frontendPort),
        NEXT_PUBLIC_API_ORIGIN: backendUrl,
        NEXT_PUBLIC_API_PREFIX: '/api/v1',
      },
    },
  ],
});
