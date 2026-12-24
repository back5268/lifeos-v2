import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: 'tests',
  testMatch: '*.spec.ts',
  fullyParallel: true,
  timeout: 25000,
  workers: 2,
  use: {
    actionTimeout: 6500,
    baseURL: 'http://localhost:4180/lifeos-v2/',
    browserName: 'chromium',
    locale: 'vi-VN',
    timezoneId: 'Asia/Ho_Chi_Minh',
    reducedMotion: 'reduce',
    trace: 'retain-on-failure',
  },
  webServer: {
    command:
      'BASE_PATH=/lifeos-v2/ npm run build && BASE_PATH=/lifeos-v2/ npm run preview -- --port 4180 --strictPort',
    url: 'http://localhost:4180/lifeos-v2/',
    timeout: 90000,
  },
})
