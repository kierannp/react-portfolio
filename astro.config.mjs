import { defineConfig } from "astro/config"
import react from "@astrojs/react"
import sitemap from "@astrojs/sitemap"
import mdx from "@astrojs/mdx"
import remarkMath from "remark-math"
import rehypeKatex from "rehype-katex"

export default defineConfig({
  site: "https://kierannp.github.io",
  // Match the Gatsby URLs (/grouper-demo/ with a trailing slash).
  trailingSlash: "always",
  integrations: [
    react(),
    mdx(),
    sitemap({ filter: page => !page.includes("/404") }),
  ],
  // Posts: $inline$ and $$display$$ LaTeX, rendered to HTML at build time
  // (no math JavaScript in the browser). Code blocks are highlighted by
  // Shiki, also at build time.
  markdown: {
    remarkPlugins: [remarkMath],
    rehypePlugins: [rehypeKatex],
    // [^1] footnotes are used for citations, so label the list accordingly.
    remarkRehype: { footnoteLabel: "References" },
    shikiConfig: { theme: "github-light" },
  },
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
