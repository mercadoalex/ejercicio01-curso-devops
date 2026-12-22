// Pruebas end-to-end con Playwright.
// - En el pipeline: E2E_BASE_URL apunta al sitio desplegado en dev.
// - En local: sin E2E_BASE_URL, Playwright arranca `npm start` (antes corre `npm run build`).
const { defineConfig, devices } = require('@playwright/test');

const baseURL = process.env.E2E_BASE_URL || 'http://127.0.0.1:3000';

module.exports = defineConfig({
  testDir: './e2e',
  timeout: 30_000,
  expect: { timeout: 10_000 },
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure'
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : {
        // Usa una copia de los datos para no tocar data/clientes.json.
        command:
          'mkdir -p test-results && cp data/clientes.json test-results/e2e-clientes.json && node server/server.js',
        env: { DATA_FILE: 'test-results/e2e-clientes.json' },
        url: 'http://127.0.0.1:3000/health',
        reuseExistingServer: true,
        timeout: 30_000
      }
});
