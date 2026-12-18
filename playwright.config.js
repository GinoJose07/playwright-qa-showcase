import { defineConfig, devices } from '@playwright/test';

const port = process.env.PORT ?? '3210';
const baseURL = `http://127.0.0.1:${port}`;
const chrome = devices['Desktop Chrome'];
const signedInAs = (role) => ({
  name: role,
  testDir: `./tests/${role}`,
  dependencies: ['setup'],
  use: { ...chrome, storageState: `playwright/.auth/${role}.json` },
});

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  // Safe by default: tests that change data run only when asked for.
  grepInvert: process.env.ALLOW_DATA_CHANGES === 'yes' ? undefined : /@writes-data/,
  use: { baseURL, trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  webServer: { command: 'node app/server.mjs', url: baseURL, env: { PORT: port } },
  projects: [
    { name: 'setup', testMatch: /auth\.setup\.js/ },
    { name: 'guest', testDir: './tests/guest', use: chrome },
    signedInAs('admin'),
    signedInAs('learner'),
  ],
});
