import { resolve } from 'node:path';
import { defineConfig } from 'vite';

const pages = ['index', 'collection', 'product', 'about', 'contact', 'cart', 'checkout', 'confirmation'];

export default defineConfig({
  server: { port: 5190, strictPort: true },
  preview: { port: 5190 },
  build: {
    rollupOptions: {
      input: Object.fromEntries(pages.map((p) => [p, resolve(__dirname, `${p}.html`)])),
    },
  },
});
