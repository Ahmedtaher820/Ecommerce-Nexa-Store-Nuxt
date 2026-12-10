import { defineConfig } from 'vitest/config'
import { resolve } from 'node:path'

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['tests/unit/**/*.{test,spec}.ts', 'tests/api/**/*.{test,spec}.ts'],
    setupFiles: ['tests/unit/setup.ts'],
    testTimeout: 180_000,
    hookTimeout: 180_000,
    teardownTimeout: 60_000,
    // One fork at a time — avoids OOM from a pool and avoids singleFork IPC timeouts after long seeds
    pool: 'forks',
    fileParallelism: false,
    poolOptions: {
      forks: {
        minForks: 1,
        maxForks: 1
      }
    }
  },
  resolve: {
    alias: {
      '~': resolve(__dirname, './app'),
      '@': resolve(__dirname, './app'),
      '~~': resolve(__dirname, '.'),
      '@@': resolve(__dirname, '.')
    }
  }
})
