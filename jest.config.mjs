import nextJest from 'next/jest.js'

const createJestConfig = nextJest({ dir: './' })

const shared = {
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  moduleNameMapper: { '^@/(.*)$': '<rootDir>/src/$1' },
}

/** Only component tests (.tsx) need a browser environment, which is slow to start. */
const logic = createJestConfig({
  ...shared,
  displayName: 'logic',
  testEnvironment: 'node',
  testMatch: ['<rootDir>/src/**/*.test.ts'],
})
const components = createJestConfig({
  ...shared,
  displayName: 'components',
  testEnvironment: 'jsdom',
  testMatch: ['<rootDir>/src/**/*.test.tsx'],
})

export default async function config() {
  return {
    // The form tests go through several steps, which takes longer on small CI machines.
    testTimeout: 20_000,
    projects: [await logic(), await components()],
  }
}
