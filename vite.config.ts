import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [
    react(),
    {
      // Monaco ships a vendored copy; compile it against our patched release.
      name: 'workpanel-patched-monaco-sanitizer',
      enforce: 'pre',
      transform(source, id) {
        if (!id.replace(/\\/g, '/').endsWith('/monaco-editor/esm/vs/base/browser/domSanitize.js')) {
          return;
        }
        const vendoredImport = './dompurify/dompurify.js';
        if (!source.includes(vendoredImport)) {
          this.error('Monaco sanitizer import changed; recheck the bundled DOMPurify version.');
        }
        return { code: source.replace(vendoredImport, 'dompurify'), map: null };
      },
    },
  ],
  optimizeDeps: { exclude: ['monaco-editor', 'monaco-editor/editor/editor.api.js'] },
  server: {
    port: 5173,
  },
});
