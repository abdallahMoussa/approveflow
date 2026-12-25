import { defineConfig } from 'cypress'

export default defineConfig({
  e2e: {
    baseUrl: 'http://localhost:3000',
    viewportWidth: 1280,
    viewportHeight: 900,
    // The first visit of a page is slow on a busy machine.
    defaultCommandTimeout: 15_000,
  },
  screenshotOnRunFailure: false,
})
