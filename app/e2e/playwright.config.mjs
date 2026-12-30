// Config da suíte E2E versionada (P1). Sobe app/server com DB temporário
// em porta efêmera (global-setup), roda contra app/web buildado/servido pelo
// próprio servidor e limpa tudo ao fim (global-teardown). Ver README.md.
import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  workers: 1,
  timeout: 90_000,
  expect: { timeout: 12_000 },
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['line'], ['html', { open: 'never' }]] : 'line',
  outputDir: './test-results',
  globalSetup: './helpers/global-setup.mjs',
  globalTeardown: './helpers/global-teardown.mjs',
  use: {
    // baseURL real (porta efêmera) é injetado por fixture em helpers/fixtures.mjs
    // a partir de .e2e-state.json — nunca fixo aqui.
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    {
      name: 'desktop-1280x720',
      use: { viewport: { width: 1280, height: 720 } },
    },
    {
      name: 'mobile-360x800',
      use: {
        viewport: { width: 360, height: 800 },
        isMobile: true,
        hasTouch: true,
      },
    },
  ],
})
