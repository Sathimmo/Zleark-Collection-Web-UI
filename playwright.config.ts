import { defineConfig } from '@playwright/test';

// Needs the real backend (scripts/backend.sh start, node scripts/seed.mjs) and the app on port 3000, mocks off.
export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 45_000,
  retries: 0,
  fullyParallel: true,
  workers: 3,
  use: { actionTimeout: 15_000, baseURL: process.env.E2E_URL ?? 'http://localhost:3000', channel: 'chrome', viewport: { width: 1440, height: 1000 }, screenshot: 'only-on-failure' },
});
