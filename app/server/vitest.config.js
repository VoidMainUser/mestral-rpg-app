import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'node',
    include: ['test/**/*.test.js'],
    // testes de integracao usam app.inject/WS com arquivos isolados;
    // dentro do arquivo a ordem e sequencial (rng injetado por fila).
    sequence: { concurrent: false },
    testTimeout: 15000,
    hookTimeout: 20000,
  },
})
