/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { configDefaults } from 'vitest/config'

// Link previews need absolute URLs. Fixed domain: Vercel's VERCEL_PROJECT_PRODUCTION_URL pointed at another alias where the image 404s.
const SITE_URL = process.env.SITE_URL ?? 'https://portfoliofa.vercel.app'

export default defineConfig({
  plugins: [react(), { name: 'site-url', transformIndexHtml: (html) => html.replaceAll('%SITE_URL%', SITE_URL) }],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['src/test/setup.ts'],
    exclude: [...configDefaults.exclude, '.superpowers/**'],
  },
})
