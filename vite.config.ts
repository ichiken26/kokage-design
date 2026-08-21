import { defineConfig } from 'vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'
import { cloudflare } from '@cloudflare/vite-plugin'

import { catalogRawPlugin } from './build/catalog-raw-plugin.ts'
import { catalogSavePlugin } from './build/catalog-save-plugin.ts'
import { apiSpecPlugin } from './build/api-spec-plugin.ts'

const config = defineConfig({
  resolve: { tsconfigPaths: true },
  server: {
    watch: {
      ignored: ['**/catalog/**'],
    },
  },
  plugins: [
    apiSpecPlugin(),
    catalogRawPlugin(),
    catalogSavePlugin(),
    cloudflare({ viteEnvironment: { name: 'ssr' } }),
    tanstackStart(),
    viteReact(),
  ],
})

export default config
