import { existsSync } from 'node:fs';
import { defineConfig } from 'vite';
// Editor teks hanya ada di komputer pembuat; tanpa folder itu game tetap jalan seperti biasa.
const editor = './tools/editor/plugin.mjs';
export default defineConfig(async () => ({ base: './', plugins: existsSync(new URL(editor, import.meta.url)) ? [(await import(new URL(editor, import.meta.url).href)).default()] : [], build: { target: 'es2022', chunkSizeWarningLimit: 900 }, server: { port: 5173 } }));
