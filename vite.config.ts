/// <reference types="vitest/config" />
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

// Çalışma anında dışarıya hiçbir istek gitmesin diye derlenmiş sayfaya eklenen içerik güvenlik politikası.
// Geliştirme sunucusunda eklenmez: React'in hızlı yenileme betiği satır içi çalışır.
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'wasm-unsafe-eval'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
].join('; ');

function cspEklentisi(): Plugin {
  return {
    name: 'ats-csp',
    apply: 'build',
    transformIndexHtml(html) {
      return {
        html,
        tags: [{ tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: CSP }, injectTo: 'head-prepend' }],
      };
    },
  };
}

export default defineConfig({
  base: '/ATS/',
  plugins: [react(), cspEklentisi()],
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    globals: true,
  },
});
