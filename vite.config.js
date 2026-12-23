import { defineConfig } from 'vite';
import { resolve } from 'path';
import { estatico, primeiraPintura, endereco } from './tools/estatico.mjs';
// Endereço público do site, usado em canonical, og:url e og:image. Troque aqui (ou passe SITE_URL no build) quando houver domínio próprio.
// O endereço abaixo é a publicação atual na Vercel: provisório, não é o domínio definitivo.
const SITE_URL = process.env.SITE_URL || 'https://portfolio-coral-gamma-mmz7f80vf7.vercel.app/';
export default defineConfig({
  worker: { format: 'es' },
  base: './',
  plugins: [estatico(), endereco(SITE_URL), primeiraPintura()],
  build: {
    target: 'es2022',
    rollupOptions: { input: { main: resolve('index.html'), privacidade: resolve('privacidade.html') } },
  },
  server: { host: '127.0.0.1', port: 5180 },
  preview: { host: '127.0.0.1', port: 5181 },
});
// O servidor e o build usam os mesmos moldes (tools/estatico.mjs).
