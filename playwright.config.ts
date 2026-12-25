import process from 'node:process';

import { defineConfig } from '@playwright/test';

const siteAddress = 'http://127.0.0.1:4321';

export default defineConfig({
  testDir: 'apps/site/e2e',
  fullyParallel: true,
  reporter: 'list',
  use: {
    baseURL: siteAddress,
    trace: 'retain-on-failure',
  },
  webServer: {
    command: 'pnpm --filter browser-design-toolkit-site preview --host 127.0.0.1 --port 4321',
    url: siteAddress,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
