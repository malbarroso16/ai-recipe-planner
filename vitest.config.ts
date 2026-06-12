import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    setupFiles: ['./packages/api/test/setup.ts'],
    reporters: ['verbose', 'json'],
    outputFile: {
      json: 'test-results.log',
    },
  },
});
