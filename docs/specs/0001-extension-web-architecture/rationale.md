## Context

> ⚠️ Premise note: This product includes a public site and fourteen extension tools. One architecture decision cannot define or verify every tool. This spec settles only the foundation. The feature work should be split into separate decisions, starting with the risky Figma clipboard and responsive frame behavior.

The workspace was empty. There is no existing language, framework, deployment, or project convention to preserve. The product is a local first browser extension plus a public marketing and documentation site. No team size or scale target was provided, so this decision favors a stack that a small team can build and operate without a product server.

The reference documentation describes page inspection, editable Figma copy, design token export, code export, responsive previews, screenshots, and several page analysis tools. It says page data stays in the user's browser, there is no account or extension analytics, and users trigger copy and downloads. Your choices are a Chromium first extension, a static public site, no account or page data upload, a free first release, and no remote telemetry.

The dock, inspector card, and side panel are injected into the current page. The panel shifts the page and the dock moves into the remaining width. Responsive previews and full page capture introduce additional frame, scroll, sticky element, lazy loading, and browser capture constraints. A local page analysis tool must not become a general crawler or send inspected page contents to a server.

For the first activation slice, the browser action is the canonical entrypoint and `Alt+R` invokes the same toggle. Both are explicit user actions. The overlay mounts only in the active page after activation, and its in memory page state is cleared when the user turns it off, dismisses the last open tool with `Esc`, navigates to another page, or the extension invalidates the content script. Other tool shortcuts remain feature decisions.

At scaffold time, pin one tested Node LTS version and one exact pnpm version. Record the Node version in `engines`, the pnpm version in `packageManager`, and use the same versions with a frozen lockfile in CI. Exact version numbers are selected from the supported releases available at scaffold time, not guessed in this decision record.

No build approach is recorded. For the later feature work, use thin end to end slices so the extension, page overlay, and browser APIs are proven together before the remaining tools are added.

## Options considered

### Option 1: One pnpm workspace with WXT, Vue, Astro, and no backend

Keep the extension and site in one workspace, but build and release them separately. WXT builds the Manifest V3 extension, its official Vue module mounts Vue apps in separate extension entrypoints, Astro builds the static site, and a small shared package contains only browser independent code. (basis: your stack choices, [WXT Vue integration](https://wxt.dev/guide/essentials/frontend-frameworks), [Astro design rationale](https://docs.astro.build/en/concepts/why-astro/))

**Pros**:

1. The user experience can match the page overlay without putting extension UI into the website app.
2. Shared types and pure utilities can be tested once, while browser APIs remain isolated in the extension.
3. No product backend, account system, or server operations are required for the selected first release.

**Cons**:

1. The workspace has two app build pipelines and separate release steps.
2. WXT, the Vue module, and the browser family still require compatibility tests.
3. A static site cannot implement account or license behavior without a later service decision.

### Option 2: Separate repositories with a hand built Manifest V3 app

Build the extension with Vite and Vue, and keep the Astro site in another repository. This reduces workspace tooling and keeps each release independent, while the team owns more extension manifest and packaging logic and must coordinate shared code. (basis: [Chrome content script model](https://developer.chrome.com/docs/extensions/develop/concepts/content-scripts), [WXT browser targets](https://wxt.dev/guide/essentials/target-different-browsers))

**Pros**:

1. Each app has a small and independent repository.
2. The extension build can be customized without framework conventions.
3. The site and extension can evolve on separate schedules.

**Cons**:

1. Manifest generation, extension entrypoints, and browser packaging become project owned work.
2. Shared types and utilities need a package publishing or duplication policy.
3. The current workspace has no reason to split work across repositories.

### Option 3: React centered extension and server rendered React site

Use a React extension framework and a server rendered React site such as Next.js. This offers one UI language across surfaces and can support server features, but it does not match your Vue choice or the content first static site requirement. (basis: your Vue and Astro selections, [Astro design rationale](https://docs.astro.build/en/concepts/why-astro/))

**Pros**:

1. A team already skilled in React can reuse familiar patterns.
2. Server rendering is available if the site later needs dynamic user features.
3. A larger React ecosystem can shorten work for some extension interfaces.

**Cons**:

1. It overrides your explicit Vue and Astro choices without a product need.
2. Server rendering adds a runtime and deployment concern to a site that can be static.
3. The extension still has separate browser permissions, content scripts, and lifecycle concerns.

### Option 4: Add a cloud backend for accounts, sync, and licensing now

Add an API, account provider, database, and payment or license service from the first release. This is the right direction only if the product must ship paid licensing, cross device data, or team features now. (basis: your free first release and local only choices, [Privacy and permissions documentation](https://www.designtoolkit.online/docs/privacy/), [Plans and license documentation](https://www.designtoolkit.online/docs/plans-and-license/))

**Pros**:

1. It can support account based sync and license activation.
2. It creates a path to paid plans and cross device collections.
3. A server can handle user initiated workflows that do not fit browser storage.

**Cons**:

1. It contradicts your selected free first release and no account model.
2. It expands privacy, security, payment, support, and operational work.
3. It creates a place where sensitive page content could be sent accidentally.

## Rationale

Option 1 follows your explicit choices and keeps the product's most sensitive boundary clear: the page is read in the user's browser, not sent to an application server. WXT reduces custom extension packaging work, and its official Vue integration supports the Vue choice. The in page dock, inspector, and panel should mount as one isolated content script UI. Shadow DOM prevents styles from leaking between the page and the extension, while the isolated content script world retains extension API access. (basis: [WXT Vue integration](https://wxt.dev/guide/essentials/frontend-frameworks), `wxt-browser-extensions` guidance for Shadow DOM and isolated worlds, [privacy documentation](https://www.designtoolkit.online/docs/privacy/))

Astro keeps the site as a static content app. Cloudflare Pages is the selected host, and no Worker or server route is needed yet. Vitest covers pure extraction and formatting utilities, while Playwright covers public site behavior. The extension itself needs smoke tests in real Chromium because permissions, keyboard commands, and content script injection cannot be proven by unit tests alone. (basis: [Astro design rationale](https://docs.astro.build/en/concepts/why-astro/), [WXT browser targets](https://wxt.dev/guide/essentials/target-different-browsers), `vitest` skill)

The reference calls its page shifted panel a side panel. Chrome also has a browser native side panel API, but the documented page shifting and dock repositioning point to an in page overlay instead. Using the native browser panel would not reproduce that layout. Keep the whole overlay in a Shadow DOM root and use extension APIs only for user initiated injection, storage, downloads, and permission requests. Request access to another origin only when a feature needs its styles or media. (basis: [toolbar documentation](https://www.designtoolkit.online/docs/toolbar/), [inspector documentation](https://www.designtoolkit.online/docs/inspector/), [Chrome Side Panel API](https://developer.chrome.com/docs/extensions/reference/api/sidePanel), `wxt-browser-extensions` minimal permission guidance)

The selected stack does not make the feature suite small. The documented Figma output, right to left layout, viewport rendering, cross origin styles, frame restrictions, sticky elements, lazy loading, and screenshot limits remain separate feature risks. Validate them in focused feature work before claiming parity. Do not copy the reference's brand assets or source code.

## Evidence from the reference docs

The documentation describes these independent tools: Inspect, Measure, Copy to Figma, DESIGN.md, Export code, Responsive, Colors, Fonts, Assets, Animations, Color picker, Capture all, Layout grid, and Page info. It also describes dock and keyboard controls, local privacy and permissions, installation, licensing, and troubleshooting.

The interaction rules most relevant to this architecture are:

1. `Alt+R` activates the toolkit. `Alt+I` starts Inspect, and `Alt+M` starts Measure. Single key shortcuts work only while the toolkit is active and not while typing in a field.
2. The in page inspector pins cards, lets the user move between parent and child elements, pauses so menus can be used, and selects elements without following their links.
3. Figma copy supports a whole page or a section, desktop, tablet, mobile, and custom widths, multiple queued copies, right to left text, and SVG fallback for content that cannot be rebuilt as native layers.
4. Responsive mode synchronizes scroll, clicks, text, and links across screens. Capture all produces full page screenshots, handles sticky elements and late content, and may need to report incomplete captures.
5. The privacy guide describes current tab access after a user action, local storage for preferences, an offscreen document for requested file saves, and origin access requested when remote styles or images are needed.
6. The docs describe a seven day trial and a one time lifetime license. This is intentionally outside the first release because you chose free access with no license checks.

The docs state Chrome 110 or newer and name Microsoft Edge, Brave, and other Chromium browsers. Your browser support selection also named Opera, Vivaldi, and Arc, with Chrome tested first and the other browsers checked where their APIs permit.

I visited all 21 pages in the docs navigation, read their visible content and FAQ answers, and sampled frames from available muted videos. Videos exist for the introduction and most tool guides. The install, shortcuts, page info, plans, privacy, and troubleshooting pages have no embedded demo video.

## References

**Project sources**:

1. The selected stack and product boundaries confirmed in this conversation.
2. `.agents/skills/wxt-browser-extensions/` for isolated content scripts, Shadow DOM, and least permission patterns.
3. `.agents/skills/vue-best-practices/` for Vue 3 Composition API and explicit component boundaries.
4. `.agents/skills/vitest/` for Vite native test organization.

**Practices and standards**:

1. Least privilege for browser permissions.
2. Keep sensitive page content on device unless a feature has an explicit, user approved reason to send it.
3. Keep static content out of a server runtime until dynamic server behavior is required.
4. Use small end to end slices for high risk browser integrations.

**Links**:

1. Chrome content scripts: https://developer.chrome.com/docs/extensions/develop/concepts/content-scripts
2. Chrome permissions list: https://developer.chrome.com/docs/extensions/reference/permissions-list
3. Chrome tabs API: https://developer.chrome.com/docs/extensions/reference/api/tabs
4. Chrome side panel API: https://developer.chrome.com/docs/extensions/reference/api/sidePanel
5. WXT Vue integration: https://wxt.dev/guide/essentials/frontend-frameworks
6. WXT Vue starter: https://github.com/wxt-dev/wxt/tree/main/templates/vue
7. WXT browser targets: https://wxt.dev/guide/essentials/target-different-browsers
8. Astro design rationale: https://docs.astro.build/en/concepts/why-astro/
9. Design Toolkit docs: https://www.designtoolkit.online/docs/
10. Copy to Figma: https://www.designtoolkit.online/docs/copy-to-figma/
11. DESIGN.md: https://www.designtoolkit.online/docs/design-md/
12. Export code: https://www.designtoolkit.online/docs/export-code/
13. Inspector: https://www.designtoolkit.online/docs/inspector/
14. Measure: https://www.designtoolkit.online/docs/measure/
15. Responsive mode: https://www.designtoolkit.online/docs/responsive-mode/
16. Colors: https://www.designtoolkit.online/docs/colors/
17. Fonts: https://www.designtoolkit.online/docs/fonts/
18. Assets: https://www.designtoolkit.online/docs/assets/
19. Animations: https://www.designtoolkit.online/docs/animations/
20. Color picker: https://www.designtoolkit.online/docs/color-picker/
21. Capture all: https://www.designtoolkit.online/docs/capture-all/
22. Layout grid: https://www.designtoolkit.online/docs/layout-grid/
23. Page info: https://www.designtoolkit.online/docs/page-info/
24. Keyboard shortcuts: https://www.designtoolkit.online/docs/shortcuts/
25. Turn it on and the dock: https://www.designtoolkit.online/docs/toolbar/
26. Privacy and permissions: https://www.designtoolkit.online/docs/privacy/
27. Plans and license: https://www.designtoolkit.online/docs/plans-and-license/
