# Foundation

## At a glance

| # | Feature | Phase | Status |
|---|---|---|---|
| 1 | Stack and architecture | Foundation | in-progress |
| 2 | Coding standards and tooling | Foundation | done |
| 3 | Local preferences model | Foundation | planned |
| 4 | Extension design system | Foundation | planned |

## Foundations

### 1. Stack and architecture · in-progress

Scaffold the accepted workspace so the extension and public site both build from the chosen architecture.
**Done when:** the extension and site have runnable local builds, and the extension can be loaded in Chrome.
* [x] Decide the stack (spec): `/architect stack and architecture`
* [x] Scaffold from the decision: `/develop stack and architecture`
* [ ] Verify the scaffold: `/check verify stack and architecture`
* [ ] Test the scaffold: `/test stack and architecture`
Spec 0001: [architecture decision](../specs/0001-extension-web-architecture/index.md) · code in `apps/extension` and `apps/site`

### 2. Coding standards and tooling · done

Capture conventions from the real scaffold, then add shared quality checks for both apps.
**Done when:** root guidance describes the real codebase and lint, type, and test commands pass.
* [x] Capture conventions and tooling choices: `/audit`
* [x] Install the agreed tooling: `/develop tooling`
* [x] Verify the checks: `/check verify tooling`
* [x] Test the tooling: skipped by your choice; add meaningful tests with the first product feature
code in `.github/workflows/ci.yml`, `eslint.config.mjs`, `playwright.config.ts`, `prettier.config.mjs`, `package.json`, and `apps/site/package.json`

### 3. Local preferences model · needs a decision · planned

Define the small set of preferences that persist between sessions. Keep inspected page data temporary.
**Done when:** the preferences schema is versioned, preferences persist locally, and page contents are not saved by default.
* [ ] Design the local preferences model: `/architect local preferences model`

### 4. Extension design system · needs a decision · planned

Set the visual language and accessible building blocks for the dock, inspector, and in page panel, using the reference UI as interaction guidance and original product branding.
**Done when:** the design tokens and base controls support keyboard use, visible focus, screen readers, and WCAG 2.2 AA behavior.
* [ ] Design the extension UI system: `/architect extension design system`
