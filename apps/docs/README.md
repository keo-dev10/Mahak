# @keo/docs

The Mahak documentation site: Next.js (App Router) + MDX, RTL, light/dark theme, Ctrl+K search.

```bash
pnpm install
pnpm --filter @keo/ui build && pnpm --filter @keo/tokens build && pnpm --filter @keo/utils build
pnpm --filter @keo/docs dev      # http://localhost:3000
pnpm --filter @keo/docs build
```

## How a page is made

1. Add the page to `src/lib/nav.ts` (title, slug, search keywords, description).
2. Write `src/content/<slug>.mdx`. These are available without imports:
   `<Demo name="button/variants" />`, `<PropsTable name="button" />`, `<KeyboardTable rows={[…]} />`, `<Callout>`,
   and the playgrounds (`<ButtonPlayground />`…). Fenced code blocks are highlighted (Shiki).
3. **Demos** live in `src/demos/<component>/<name>.tsx` (default export, `'use client'`). `pnpm gen` collects them into
   `registry.generated.ts`, so the code shown under an example is the exact file that renders it.
4. **Props tables** come from `src/props/index.ts`. `pnpm check:props` (also run before `build`) fails if a documented
   prop no longer exists in the component source.
5. **Playgrounds** are client components in `src/playgrounds.tsx` built on `components/playground.tsx`.

## Deploying to Vercel

1. Import the GitHub repository on Vercel.
2. **Root Directory:** `apps/docs`. Framework: Next.js (detected). `vercel.json` sets the install and build commands:
   the build runs from the repo root with Turborepo, which builds `@keo/tokens`, `@keo/utils` and `@keo/ui` first.
3. Environment variable `NEXT_PUBLIC_SITE_URL` = your final URL (used for the sitemap, canonical and social images).
4. Commit `pnpm-lock.yaml` (run `pnpm install` once locally) so Vercel installs the exact versions.
5. Replace `keo-dev10` (see `src/components/site-header.tsx`) or run the repo's `pnpm rename` script.

## Performance notes (Lighthouse)

- Every page is statically generated (`generateStaticParams`, `dynamicParams = false`).
- No client-side syntax highlighter: Shiki runs on the server at build time and both themes ship as CSS variables.
- Framer Motion is loaded with `LazyMotion` (`domAnimation`) and `reducedMotion="user"`; the hero (the LCP element) is not animated.
- The theme is set by a tiny inline script before first paint, so there is no flash and no layout shift.
- Fonts: `next/font` (Vazirmatn, `display: swap`, self-hosted). Social image: `public/og.png`.
