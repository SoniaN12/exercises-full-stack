
const { defineConfig, devices } = require('@playwright/test')

module.exports = defineConfig({
  testDir: './tests',

  fullyParallel: false,
  workers: 1,

  timeout: 60000,

  expect: {
    timeout: 10000
  },

  reporter: 'html',

  use: {
    baseURL: 'http://localhost:5173',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure'
  },

  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome']
      }
    }
  ]
})
