# Releasing to npm

Releases use [Changesets](https://github.com/changesets/changesets) and GitHub Actions. You never run
`npm publish` by hand.

## One-time setup

1. **Personalise the repo** (before the first `pnpm install`):
   ```bash
   pnpm rename --github <your-username> --scope @<your-scope> --domain <docs-host> --dry   # preview
   pnpm rename --github <your-username> --scope @<your-scope> --domain <docs-host>
   ```
   Without `--scope` the packages stay `@keo/*`. If that scope is taken on npm, choose your own.
2. **Create the npm scope:** sign in at npmjs.com → *Add organization* (free for public packages) with the
   same name as your scope, or use your username as the scope (`@your-username`).
3. **Create an npm "Automation" token** and add it to GitHub: *Settings → Secrets and variables → Actions →
   New repository secret* named `NPM_TOKEN`.
4. **Commit `pnpm-lock.yaml`** (`pnpm install` creates it). CI uses `--frozen-lockfile`.
5. In GitHub: *Settings → Actions → General → Workflow permissions* → allow "Read and write" and
   "Allow GitHub Actions to create and approve pull requests" (the release PR needs it).
6. `pnpm size --update` after your first successful build, and commit `scripts/size-baseline.json`.

## Checking a package before it ships

```bash
pnpm build
pnpm check:package      # publint + "are the types wrong" for every package
pnpm size               # bundle size + tree-shaking
cd packages/ui && pnpm pack --dry-run   # lists exactly what will be published
```

The tarball should contain `dist/`, `README.md`, `LICENSE` and `package.json`, nothing else.

## Every release

1. Make your change and run `pnpm changeset`: pick the packages, choose patch/minor/major, write a
   sentence for the changelog. Commit the generated file with your PR.
2. Merge to `main`. The *Release* workflow opens (or updates) a **"chore: version packages"** PR that bumps
   versions and writes `CHANGELOG.md`.
3. Merge that PR. The workflow builds and publishes the changed packages to npm with provenance, and tags
   the release.

While versions are `0.x`, a **minor** bump may contain breaking changes; say so in the changeset.

## First release

`.changeset/initial-release.md` already lists all three packages as `minor`, so the first version PR
publishes **0.1.0** of `@keo/tokens`, `@keo/utils` and `@keo/ui`.

## If something goes wrong

- *403 on publish:* the scope does not exist, or the token cannot publish to it.
- *Provenance error:* provenance needs the repository to be public and the workflow to keep `id-token: write`.
- *Wrong files in the tarball:* check the `files` field and run `pnpm pack --dry-run`.
- A published version cannot be replaced. Publish a fixed patch and, if needed, `npm deprecate` the bad one.
