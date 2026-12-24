import { defineConfig } from 'vite';

// https://vitejs.dev/config
export default defineConfig({
  build: {
    rollupOptions: {
      // Les modules natifs ne peuvent pas être bundlés : ils restent dans node_modules.
      external: ['better-sqlite3'],
    },
  },
});
