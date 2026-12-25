# 0001. Adopt a local first extension and static site architecture

**Date**: 2026-12-24
**Status**: In Progress

## Summary

This decision sets the foundation for a Chromium extension and its public site. The extension reads the page already open in the browser, keeps page data local, and presents its dock, inspector, and side panel inside an isolated page overlay. The public site is a separate static app, and the extension has no account or backend in the first release.

## Decision

**Chosen option**: Option 1, a pnpm workspace with WXT, Vue, Astro, and Cloudflare Pages.

Build two separate apps in one repository. Use WXT and Vue for the extension, Astro for the public site, and a small shared package for browser independent code. Keep page inspection local, use minimal user requested permissions, and do not add payments or remote telemetry in the first release.

**Implementation skills**: `wxt-browser-extensions` (`pproenca/dot-skills`, `.agents/skills/wxt-browser-extensions/`) · `vue-best-practices` (`vuejs-ai/skills`, `.agents/skills/vue-best-practices/`) · `vitest` (`antfu/skills`, `.agents/skills/vitest/`)

## Proposed stack

| Layer | Choice | Reason |
|---|---|---|
| Repository shape | One pnpm workspace with `apps/extension`, `apps/site`, and `packages/core` | The apps release separately while pure types and utilities can be shared without coupling their user interfaces. |
| Runtime and CI | Pin a supported Node LTS in `engines`, pin the exact pnpm version in `packageManager`, and use a frozen lockfile in CI | Reproducible installs need the same tool versions locally and in CI. Choose the exact versions during scaffold setup. |
| Extension platform | Chromium Manifest V3, built with WXT, TypeScript, and `@wxt-dev/module-vue` | WXT supplies extension entrypoints and browser build targets. Its Vue module is an official integration. |
| Extension UI | Vue 3 Composition API, mounted in a WXT Shadow DOM content script UI | A Shadow DOM isolates the in page dock, inspector card, and page shifting panel from website styles and events. |
| Activation lifecycle | The browser action is the canonical entrypoint on normal web pages. `Alt+R` invokes the same user initiated toggle. Inject the overlay only after either action, and remove it when toggled off, on final `Esc`, on page navigation, or when the content script is invalidated. | This matches the documented activation flow while keeping injection user initiated and page state temporary. |
| Website | Astro with Markdown and MDX content collections | A static, content first site fits the product pages and documentation without a server runtime. |
| Shared code | A small `packages/core` package for pure data types, color utilities, and export models | Browser APIs stay in the extension. The site receives only code that is safe and useful to share. |
| Persistence | `browser.storage.local` for preferences only, memory for current page data | This follows your local first choice. Page contents are not saved unless you explicitly export or download them. |
| Identity and backend | None in the first release | You chose a free release with no license checks. No account, database, API, queue, or remote file store is needed. |
| Permissions | `activeTab`, `scripting`, and `storage`; request optional site access only when a user starts a feature that needs another origin | The extension reads only the current page after a user action and asks before reading remote styles or images. |
| Hosting and distribution | Static Astro site on Cloudflare Pages; extension published to the Chrome Web Store first | This matches your selections and leaves the extension and site as independent releases. |
| Browser support | Chrome 110 or newer is the documented baseline. Test Chrome first, then Edge, Brave, Opera, Vivaldi, and Arc where their APIs permit. | Browser APIs can differ even when browsers share Chromium. Treat Chrome as the first release commitment and other browsers as compatibility targets. |
| Testing | Vitest for pure utilities, Playwright for site flows, manual extension smoke tests in real Chrome | This covers shared logic and the public site while browser permission behavior is still checked in a real extension. |
| Observability | Local development logs only, with no remote telemetry | This preserves your no analytics choice and avoids sending sensitive page details to a service. |

The extension uses the isolated content script world for DOM and computed style reads. It does not enter the page's main JavaScript world unless a separately approved feature proves that access is necessary.

The documented side panel is part of the page overlay: the page shifts to make room and the dock moves with it. Do not use Chrome's native side panel API for this surface.

## Consequences

**Positive**:

1. The extension and public site can be built and released independently without operating a product backend.
2. The browser reads page content locally, and permission requests can be made when a user starts the related feature.
3. Shadow DOM protects extension controls from most host page CSS and event conflicts.
4. Vue, WXT, Astro, and the selected testing tools have separate, clear responsibilities.

**Negative / tradeoffs**:

1. The workspace maintains two build systems and needs separate release checks for the site and extension.
2. The extension still has to handle browser specific APIs, restricted browser pages, cross origin assets, frames, and page content that changes while a tool is open.
3. A custom Shadow DOM overlay needs careful focus, keyboard, screen reader, and cleanup handling.
4. No account, license, or cloud sync means the first release will not reproduce the reference's paid lifetime license flow.

**Neutral**:

1. The architecture defaults to Chrome Web Store release, with other Chromium browsers tested after Chrome.
2. No build approach is recorded. Later product work should use thin end to end slices rather than building all tools in one pass.

## Follow-up

1. [ ] Before broad implementation, prove that the Figma clipboard result creates editable layers, including right to left text and custom widths. This is the highest risk integration in the documented tool set.
2. [ ] Design separate feature specs for Figma copy, inspection and measurement, code export, responsive preview and capture, and page analysis tools. This architecture decision does not define every tool's implementation behavior.
3. [ ] Add the selected WXT, Vue, and Vitest skill pointers to the project root `AGENTS.md` when `/audit` creates it. No root `AGENTS.md` exists yet.
4. [ ] Review the selected pnpm skill before using it. Its installer reported a Critical Snyk result with five findings, despite Safe and zero Socket alerts. It remains unused pending review.
5. [ ] Cloudflare and Playwright MCPs were deferred. Consider them only if account level deployment or agent driven browser control becomes useful.
6. [ ] Confirm the public site's page list and languages in a separate site feature decision.

## Rationale

Reasoning and options: see [rationale.md](rationale.md).
