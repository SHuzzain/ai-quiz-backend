# @backend/tsconfig

Shared TypeScript configurations for the monorepo.

## Usage

Add as a dev dependency:

```json
{
  "devDependencies": {
    "@backend/tsconfig": "workspace:*"
  }
}
```

Then extend from one of the presets in your `tsconfig.json`:

```json
{
  "extends": "@backend/tsconfig/base.json",
  "include": ["src/**/*.ts"]
}
```

## Presets

- **`base.json`** — Strict defaults for apps/packages that only type-check (`noEmit: true`). Use for apps, type-check-only packages (e.g. `@backend/env`), and the repo root.
- **`library.json`** — Extends `base.json`, enables emitting `declaration`/`sourceMap`, sets `composite: true`, `outDir: dist`, `rootDir: src`. Use for publishable/composable packages (`@backend/auth`, `@backend/db`, `@backend/api`).
