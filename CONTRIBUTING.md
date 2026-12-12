# Contributing to Mahak

Thanks for helping make Persian interfaces better! This guide covers setup and the rules that keep the
codebase consistent.

## Setup

Requirements: Node.js ≥ 20.11 and [pnpm](https://pnpm.io) (the exact version is pinned in `package.json`;
`corepack enable` picks it up automatically).

```bash
pnpm install
pnpm build        # builds every package (tokens first, then dependents)
pnpm test         # unit + component + a11y tests
pnpm lint
pnpm typecheck
```

## Repository layout

| Path              | Purpose                                              |
| ----------------- | ---------------------------------------------------- |
| `packages/tokens` | Design tokens, light/dark themes, Tailwind v4 theme  |
| `packages/utils`  | Jalali dates, Persian digits, text normalization     |
| `packages/ui`     | React components                                     |
| `apps/docs`       | Documentation site and live playground (Next.js)     |

## Ground rules

**RTL-first.** Use logical properties only: `ms-*`/`me-*`/`ps-*`/`pe-*`/`start-*`/`end-*`/`text-start`/
`rounded-s`, or `margin-inline-start` and friends in CSS. ESLint rejects `ml-*`, `pr-*`, `left-*`,
`text-left`, `marginLeft` and similar in `packages/ui` and `apps/docs`. Icons that imply direction must
mirror in RTL.

**Accessibility is not optional.** Every component needs full keyboard support, correct ARIA, and a
`vitest-axe` test. Check both themes — contrast is covered by tests in `packages/tokens`.

**Strict TypeScript.** No `any`, no non-null assertions. Comment only what is not obvious from the code.

**Small bundles.** Packages are `sideEffects: false` (except CSS) and export named symbols so bundlers can
tree-shake. Avoid new runtime dependencies; justify any you add in the PR.

**No letter-spacing on Persian text.** Tracking breaks the joining of Arabic-script letters.

## Commits and pull requests

- Use [Conventional Commits](https://www.conventionalcommits.org) (`feat(ui): add Drawer`, `fix(utils): ...`).
- A pre-commit hook runs ESLint and Prettier on staged files.
- Add a changeset for any user-facing change: `pnpm changeset`.
- CI runs lint, format check, typecheck, tests with coverage, and build on every PR.

## Reporting bugs

Open an issue with a minimal reproduction. For date bugs, include the Jalali date, the expected Gregorian
date, and the actual result.
