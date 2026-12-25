import { defineConfig } from 'vite';
// Port 5174 always: saves belong to an address, so the port must not wander. (The Third Voice uses 5173.)
export default defineConfig({
  server: { host: '127.0.0.1', port: 5174, strictPort: true },
  build: { target: 'es2022', chunkSizeWarningLimit: 2000 },
});
