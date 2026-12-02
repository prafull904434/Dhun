import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Components use the .js extension (like Create React App), so tell Vite that .js files contain JSX.
export default defineConfig({
  plugins: [react({ include: /\.(js|jsx)$/ })],
  esbuild: { loader: 'jsx', include: /src\/.*\.jsx?$/, exclude: [] },
  optimizeDeps: { esbuildOptions: { loader: { '.js': 'jsx' } } },
  server: { port: 3000, strictPort: true },
  preview: { port: 3000, strictPort: true },
});
