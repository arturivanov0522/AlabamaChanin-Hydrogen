import {defineConfig} from 'vite';
import {hydrogen} from '@shopify/hydrogen/vite';
import {oxygen} from '@shopify/mini-oxygen/vite';
import {reactRouter} from '@react-router/dev/vite';
import tsconfigPaths from 'vite-tsconfig-paths';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  // Allowlist hosts for dev server (useful when exposing via ngrok)
  // You can set `ALLOWED_HOSTS="host1,host2"` or `NGROK_HOST="<hostname>"` in your environment.
  server: {
    allowedHosts: [
      'localhost',
      '127.0.0.1',
      // Cast to `any` to avoid TypeScript errors for custom env vars
      ...((process.env as any).NGROK_HOST
        ? [(process.env as any).NGROK_HOST]
        : []),
      ...((process.env as any).ALLOWED_HOSTS
        ? (process.env as any).ALLOWED_HOSTS.split(',')
            .map((h: string) => h.trim())
            .filter(Boolean)
        : []),
    ],
  },
  plugins: [
    tailwindcss(),
    hydrogen(),
    oxygen(),
    reactRouter(),
    tsconfigPaths(),
  ],
  build: {
    // Allow a strict Content-Security-Policy
    // without inlining assets as base64:
    assetsInlineLimit: 0,
  },
  ssr: {
    optimizeDeps: {
      /**
       * Include dependencies here if they throw CJS<>ESM errors.
       * For example, for the following error:
       *
       * > ReferenceError: module is not defined
       * >   at /Users/.../node_modules/example-dep/index.js:1:1
       *
       * Include 'example-dep' in the array below.
       * @see https://vitejs.dev/config/dep-optimization-options
       */
      include: ['prop-types', 'classnames', 'swiper', 'swiper/react'],
    },
  },
});
