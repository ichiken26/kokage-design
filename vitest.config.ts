import { cloudflareTest } from '@cloudflare/vitest-pool-workers'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import { defineConfig } from 'vitest/config'

import { catalogRawPlugin } from './build/catalog-raw-plugin.ts'
import { apiSpecPlugin } from './build/api-spec-plugin.ts'

export default defineConfig({
  plugins: [
    apiSpecPlugin(),
    catalogRawPlugin(),
    cloudflareTest({ wrangler: { configPath: './wrangler.jsonc' } }),
    tanstackStart(),
  ],
  test: {
    include: ['src/tests/**/*.test.ts'],
    testTimeout: 30000,
  },
})
