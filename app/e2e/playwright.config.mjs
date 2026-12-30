// Config da suíte E2E versionada (P1). Sobe app/server com DB temporário
// em porta efêmera (global-setup), roda contra app/web buildado/servido pelo
// próprio servidor e limpa tudo ao fim (global-teardown). Ver README.md.
import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  workers: 1,
  timeout: 60_000,
  expect: { timeout: 12_000 },
  retries: 1,
  reporter: process.env.CI ? [['line'], ['html', { open: 'never' }]] : 'line',
  outputDir: './test-results',
  globalSetup: './helpers/global-setup.mjs',
  globalTeardown: './helpers/global-teardown.mjs',
  use: {
    // baseURL real (porta efêmera) é injetado por fixture em helpers/fixtures.mjs
    // a partir de .e2e-state.json — nunca fixo aqui.
    // trace/screenshot desligados por padrão: reter artefato em corrida longa
    // serializada derrubava navegações (ERR_ABORTED/timeout) no Windows.
    // Habilite com E2E_ARTIFACTS=1 para depurar uma falha específica.
    trace: process.env.E2E_ARTIFACTS ? 'retain-on-failure' : 'off',
    screenshot: process.env.E2E_ARTIFACTS ? 'only-on-failure' : 'off',
    // video desligado: gravar webm em 70 execuções serializadas derrubava
    // navegações com ERR_ABORTED em corrida longa (ver achados A1).
    video: 'off',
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
