import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vitest/config';
import { mockApi } from './src/lib/dev/mock-api.ts';

export default defineConfig({
  plugins: [
    tailwindcss(),
    sveltekit({
      preprocess: vitePreprocess(),
      // One shell for every path: the box serves bento at / and the dashboard's
      // API answers unknown paths with index.html too.
      adapter: adapter({ fallback: 'index.html' })
    }),
    mockApi()
  ],
  test: {
    include: ['src/**/*.test.ts'],
    environment: 'node'
  }
});
