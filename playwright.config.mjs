import { defineConfig, devices } from '@playwright/test';

/**
 * End-to-end smoke tests — `npm run test:e2e`.
 *
 * By default they start `next dev` on port 3100 and run against it. To test
 * a deployed site instead, set BASE_URL:
 *   BASE_URL=https://baesafe.in npm run test:e2e
 *
 * The tests create Shopify carts (never orders), so they are safe to run
 * against the live store.
 */
const baseURL = process.env.BASE_URL ?? 'http://localhost:3100';

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 60_000,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list']],
  use: {
    baseURL,
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: process.env.BASE_URL
    ? undefined
    : {
        command: 'npx next dev -p 3100',
        url: 'http://localhost:3100',
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
      },
});
