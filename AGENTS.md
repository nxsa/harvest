# Browser Design Toolkit

## Stack

- **Language and runtime**: TypeScript, Node.js 24.15
- **Frameworks**: WXT and Vue for the Chromium extension, Astro for the public site
- **Key dependencies**: WXT, Vue, Astro
- **Package manager**: pnpm 11.23.0
- **Hosting**: Cloudflare Pages for the static site; the extension has no backend

## Build approach

Tracer Bullet: prove a real path from user action through page access to a useful result before expanding the tools.

## Commands

- Install: `pnpm install --frozen-lockfile`
- Development: `pnpm dev:extension`, `pnpm dev:site`
- Build: `pnpm build`
- Test: `pnpm test` and `pnpm test:e2e`

## Specs

Stored in `docs/specs/` as numbered Markdown files.

## Rules

- Keep functions pure by default. Put browser, storage, and network effects at explicit boundaries.
- Prefer immutable data and avoid shared mutable module state.
- Use strict TypeScript for new code and handle expected failures explicitly.
- Organize feature code by product feature. Keep app specific code in its workspace; share only browser independent code through `packages/core`.
- Read page data only after a user action. Keep it local and temporary unless the user explicitly exports it.
- Request the smallest browser permissions needed. Do not add remote page telemetry.
- Meet WCAG 2.2 AA for user facing controls, including keyboard use and visible focus.
- Document public contracts, use consistent names, and make error messages predictable.

## Tooling

Configured: ESLint and Prettier; `pnpm lint`, `pnpm format:check`, and `pnpm typecheck`; Vitest through `pnpm test`; Playwright through `pnpm test:e2e`; GitHub Actions runs quality checks on push. Test suites are currently empty, so add coverage with each feature.

## Git

- integration: on
- branch prefix: feat/
- commit: per-milestone

## Agent skills

- [wxt-browser-extensions](.agents/skills/wxt-browser-extensions/): `pproenca/dot-skills`, WXT injection, permissions, and extension UI patterns.
- [vue-best-practices](.agents/skills/vue-best-practices/): `vuejs-ai/skills`, Vue Composition API, reactivity, and component boundaries.
- [vitest](.agents/skills/vitest/): `antfu/skills`, Vitest setup and test patterns.
- [pnpm](.agents/skills/pnpm/): `antfu/skills`, workspace and dependency management.

## Context files

- [apps/extension/AGENTS.md](apps/extension/AGENTS.md): extension entrypoints, permissions, and local UI.
- [apps/site/AGENTS.md](apps/site/AGENTS.md): Astro site instructions and documentation references.
- [packages/core/AGENTS.md](packages/core/AGENTS.md): shared browser independent code.

_Drafted by /audit from the repo, worth a quick human pass. Edit freely: once a line stops matching this draft, later runs treat it as curated and will flag rather than overwrite it._
