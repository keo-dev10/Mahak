# Changesets

Every user-facing change needs a changeset. Run `pnpm changeset`, pick the affected packages and the
bump type (patch / minor / major), and commit the generated file with your PR.

On merge to `main`, the release workflow opens a "version packages" PR. Merging that PR publishes to npm.
