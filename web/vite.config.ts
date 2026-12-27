import adapter from "@sveltejs/adapter-static";
import { sveltekit } from "@sveltejs/kit/vite";
import { defineConfig } from "vite";
import wasm from "vite-plugin-wasm";
import tailwindcss from "@tailwindcss/vite";
import { resolveAppVersion } from "./src/lib/app-version.ts";

// Vercel exposes these system variables at build time; locally they are unset, so the label is `Dev`.
const appVersion = resolveAppVersion({
  vercelEnv: process.env.VERCEL_ENV,
  commitMessage: process.env.VERCEL_GIT_COMMIT_MESSAGE,
  commitSha: process.env.VERCEL_GIT_COMMIT_SHA,
  buildDate: new Date(),
});

export default defineConfig({
  plugins: [
    wasm(),
    tailwindcss(),
    sveltekit({
      adapter: adapter(),
      // One route needs all of the code, so chunks would only add round trips before the form works.
      output: { bundleStrategy: "single" },
      // Emitted as a <meta> tag with a hash for SvelteKit's inline bootstrap script. frame-ancestors cannot be set from
      // a meta tag, so vercel.json sends it as a header.
      csp: {
        mode: "hash",
        directives: {
          "default-src": ["self"],
          // The typst.ts compiler's wasm-bindgen glue calls `Function("return this")` during startup.
          "script-src": ["self", "wasm-unsafe-eval", "unsafe-eval"],
          "style-src": ["self", "unsafe-inline"],
          "img-src": ["self", "blob:", "data:"],
          "connect-src": ["self"],
          "font-src": ["self"],
          "object-src": ["none"],
          "base-uri": ["self"],
          "form-action": ["self"],
        },
      },
    }),
  ],
  define: {
    __APP_VERSION__: JSON.stringify(appVersion),
  },
  optimizeDeps: {
    exclude: ["@myriaddreamin/typst.ts"],
  },
  build: {
    target: "esnext",
  },
});
