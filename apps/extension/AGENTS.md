# Browser Design Toolkit Extension

## Overview

The Chromium Manifest V3 extension is built with WXT, Vue, and TypeScript. It reads the active page locally after a user action and keeps inspected page data in memory.

## Key files

| File | Owns |
|---|---|
| `wxt.config.ts` | WXT and extension build configuration |
| `entrypoints/background.ts` | Extension service worker |
| `entrypoints/content.ts` | Page content script entrypoint |
| `entrypoints/popup/App.vue` | Browser action popup UI |
| `entrypoints/popup/main.ts` | Popup Vue app bootstrap |

## Commands

- `pnpm --filter browser-design-toolkit-extension dev`
- `pnpm --filter browser-design-toolkit-extension build`
- `pnpm --filter browser-design-toolkit-extension compile`

## Conventions

- Use Vue 3 Composition API with `<script setup lang="ts">` for new Vue components.
- Keep feature logic in feature folders. Keep WXT entrypoints at the paths the framework expects.
- Inject the page overlay only after a user action, use Shadow DOM to isolate its styles, and clean it up when the session ends.
- Keep page inspection local. Do not send page content to a server or store it by default.
- Use the `browser` API namespace and request only the permissions required by the active feature.

## Gotchas

- Browser restricted pages cannot run extension content scripts.
- `activeTab` grants temporary access after a user gesture; do not replace it with broad host access without a new decision.
- Keep the page in the isolated content script world unless a separately approved feature requires otherwise.

## Agent skills

- [wxt-browser-extensions](../../.agents/skills/wxt-browser-extensions/): `pproenca/dot-skills`, WXT content script injection, permissions, Shadow DOM, and cleanup.
- [vue-best-practices](../../.agents/skills/vue-best-practices/): `vuejs-ai/skills`, Vue component and reactivity practices.

## Related specs

- [Extension and site architecture](../../docs/specs/0001-extension-web-architecture/index.md)

_Drafted by /audit from the repo, worth a quick human pass. Edit freely: once a line stops matching this draft, later runs treat it as curated and will flag rather than overwrite it._
