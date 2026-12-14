import { defineConfig, devices } from '@playwright/test';

// Smoke tests against the built site (`npm run build` first). /api/annadanam is the Worker's, so tests mock it.
// By default they start `astro preview`; BASE_URL points them at a server already running instead (for example
// `npx wrangler dev`, which serves dist/ with the Worker), since astro allows one preview server at a time.
const port = 4329;
const external = process.env.BASE_URL;

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: external ?? `http://localhost:${port}`, timezoneId: 'Asia/Kolkata', trace: 'retain-on-failure' },
  webServer: external ? undefined : {
    command: `npx astro preview --port ${port}`,
    url: `http://localhost:${port}/donate`,
    reuseExistingServer: !process.env.CI,
    env: { ASTRO_TELEMETRY_DISABLED: '1' },
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'phone', use: { ...devices['Desktop Chrome'], viewport: { width: 390, height: 844 }, hasTouch: true } },
  ],
});
