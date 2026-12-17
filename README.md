# kierannp.github.io

Source for [kierannp.github.io](https://kierannp.github.io), built with
[Astro](https://astro.build) and React. Originally based on
[chetanverma16/react-portfolio-template](https://github.com/chetanverma16/react-portfolio-template).

Astro renders every page to static HTML at build time, so search engines and
link previews see the full content. Sections that need JavaScript in the
browser (fade-ins, "Read more", the map) are React components hydrated with
`client:*` directives in `src/pages/index.astro`.

## Layout

| Path | What it is |
| --- | --- |
| `src/yourdata.js` | Almost all page content: text, projects, credentials, links |
| `src/pages/` | `index.astro`, `grouper-demo.astro`, `writing/`, `404.astro` |
| `src/content/writing/` | Blog posts (see Writing below) |
| `src/layouts/Base.astro` | `<head>`: title, description, canonical, Open Graph, JSON-LD |
| `src/components/` | React sections and cards |
| `src/styles/` | SCSS, all pulled in through `mains.scss` |
| `public/` | Served as-is: CV, portrait, icons, manifest, robots.txt, Search Console verification file |
| `grouper-demo/` | The Grouper demo app, hosted separately on Cloud Run (see its README) |

## Writing

Posts live in `src/content/writing/`, one `.md` or `.mdx` file each; the
filename becomes the URL (`burnside.mdx` -> `/writing/burnside/`). Start with:

```md
---
title: "Post title"
description: "One or two sentences for the index, search results and link previews."
date: 2026-12-16
tags: [group theory]
draft: true   # shown by `npm run dev` only; remove to publish
---
```

- Maths: `$inline$` and `$$display$$` LaTeX, rendered at build time by KaTeX.
- Code: fenced blocks with a language, highlighted at build time.
- Interactive figures (`.mdx` only): import a React component and render it
  with `client:visible`, e.g. `<BenzeneCounter client:visible />`. Keep them
  in `src/components/writing/`; wrap them in `<figure className="widget">`
  for the bordered panel style.

## Commands

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # writes dist/
npm run preview    # serve dist/ locally
npm run deploy     # build, then push dist/ to kierannp/kierannp.github.io (gh-pages)
```

## Environment

Put these in `.env` (or `.env.development` / `.env.production`); they are
git-ignored.

- `PUBLIC_GOOGLE_MAPS_API_KEY`: key for the Adventures map.
- `PUBLIC_GROUPER_DEMO_URL` (optional): point the demo page at a local copy of
  the app, e.g. `PUBLIC_GROUPER_DEMO_URL=http://127.0.0.1:7861 npm run dev`
  with `PORT=7861 python grouper-demo/app.py` running.
