# Scope: Browser design toolkit

A local first Chromium extension helps designers and developers inspect a website and move useful design information into their own tools. A companion public site contains product information and the full English tool documentation.

**Build approach:** Tracer Bullet (prove a real path from user action through page access to a useful result before expanding the tools).
**Workflow:** Beta (verify each feature in the real app, then run its tests).

The first release includes all fourteen documented extension tools and the core product site with full tool docs. It is free, English only, has no user account, no paid license checks, and no remote page telemetry. Launch success is a manually observed first task completion. Public pages target WCAG 2.2 AA and good Core Web Vitals.

## At a glance

| # | Epic | Phase | Status |
|---|---|---|---|
| 1 | [Foundation](foundation.md) | Foundation | in-progress |
| 2 | [Extension tools](extension.md) | Slices 1 through 5 | planned |
| 3 | [Public site](site.md) | Site | planned |
| 4 | [Distribution](release.md) | Release | planned |

## Epic status

1. [Foundation](foundation.md): the scaffold builds and tooling is set up. Verify the extension in Chrome, then run its test gate.
2. [Extension tools](extension.md): the first working path is activation and inspection, followed by the remaining tools.
3. [Public site](site.md): build the core product pages and all English tool documentation.
4. [Distribution](release.md): package and prepare the extension for the Chrome Web Store, then check other named Chromium browsers where their APIs permit.

## Deferred

1. Paid trial, checkout, lifetime license, and refund workflow.
2. User accounts, cloud sync, and remote analytics.
3. German, French, Spanish, Portuguese, and Japanese translations.
4. Blog, guide library, free online utilities, and comparison pages.

## Legend

The first unticked box is the next step. A feature tagged `needs a decision` starts with `/architect`. A feature without that tag can go directly to its listed command. The first release is manually checked with a new user completing the Inspect task, with no custom telemetry.
