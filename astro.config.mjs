import { defineConfig } from "astro/config"
import react from "@astrojs/react"
import sitemap from "@astrojs/sitemap"

export default defineConfig({
  site: "https://kierannp.github.io",
  // Match the Gatsby URLs (/grouper-demo/ with a trailing slash).
  trailingSlash: "always",
  integrations: [
    react(),
    sitemap({ filter: page => !page.includes("/404") }),
  ],
  vite: {
    css: {
      preprocessorOptions: {
        // include-media and the @import chain predate the Sass module system;
        // they still compile, so keep the build log readable.
        scss: { silenceDeprecations: ["import", "global-builtin", "if-function"] },
      },
    },
  },
})
