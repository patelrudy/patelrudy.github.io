import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Content Security Policy for the deployed site. GitHub Pages can't send custom
// response headers, so the policy ships as a <meta> tag instead. Everything the
// site loads (scripts, styles, fonts, images) is served from its own origin.
//
// If the Resume page is re-enabled, its Google Drive iframe needs
// "frame-src https://drive.google.com" in place of "frame-src 'none'".
const contentSecurityPolicy = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "manifest-src 'self'",
  "frame-src 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
].join('; ');

// Adds production-only tags to index.html. The policy is left out of the dev
// server on purpose: Vite's hot reloading depends on an inline script.
function productionHead() {
  let base = '/';

  return {
    name: 'production-head',
    apply: 'build',
    configResolved(config) {
      base = config.base;
    },
    transformIndexHtml: {
      order: 'post',
      handler(html, { bundle }) {
        const tags = [
          {
            tag: 'meta',
            attrs: { 'http-equiv': 'Content-Security-Policy', content: contentSecurityPolicy },
            injectTo: 'head-prepend',
          },
        ];

        // Preload the one font file every page needs, so headings don't flash
        // in a fallback typeface while it downloads.
        const font = Object.keys(bundle ?? {}).find((file) =>
          /raleway-latin-wght-normal[^/]*\.woff2$/.test(file),
        );
        if (font) {
          tags.push({
            tag: 'link',
            attrs: {
              rel: 'preload',
              as: 'font',
              type: 'font/woff2',
              href: base + font,
              crossorigin: true,
            },
            injectTo: 'head',
          });
        }

        return tags;
      },
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), productionHead()],
  build: {
    // Matches the folder `npm run deploy` publishes and .gitignore excludes.
    outDir: 'build',
  },
});
