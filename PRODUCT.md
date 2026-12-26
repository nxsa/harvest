# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

The primary user is a designer studying a live website as a visual reference. The designer wants to understand its typography, spacing, colors, layout, and interaction patterns, then carry useful findings into design work.

The first release also serves frontend developers rebuilding or checking a design and people who use AI coding tools to reproduce a reference.

## Product Purpose

The product helps people inspect the design of the website already open in their browser and move useful design information into their own tools. Success means a new user can activate the extension, inspect an element, and complete a first useful task without sending page content to a service.

A companion public site explains the product and documents every first release tool.

## Positioning

The extension is a user initiated, local browser overlay for studying a live design. It reads the current page in the user's browser and offers measured information that can move into Figma or code workflows.

It is not a debugger, website crawler, or hosted page analysis service. It complements design and development tools rather than replacing them.

## Operating Context

A designer opens a normal website, activates the extension from the browser toolbar or a shortcut, and uses the dock and Inspector to read a live element. Later tool flows can copy findings into Figma, export code, inspect page assets, or compare responsive layouts.

The extension works on the page already open, including a page behind a sign in. Browser owned pages are restricted. Page inspection starts only after a user action.

## Capabilities and Constraints

The planned first release includes fourteen extension tools, a core product site, and complete English tool documentation. The planned tools include activation and inspection, Figma copy, measurement, code and design token export, responsive preview and capture, colors, fonts, assets, animations, layout grids, and page information.

The first release is free and English only. It has no user account, paid license check, cloud sync, or remote page telemetry. Preferences may persist locally, but inspected page data stays in memory unless the user explicitly exports or downloads it. No inspected page content or site address is sent to a server.

Chrome 110 or newer is the committed browser baseline. Other Chromium browsers are compatibility targets where their APIs permit. The public site targets WCAG 2.2 AA and good Core Web Vitals.

## Brand Commitments

There is no confirmed user facing product name, voice, or official logo yet. The repository name, `Browser Design Toolkit`, is a working description rather than an approved brand. The existing WXT, Vue, and Astro marks are scaffold assets, not product identity.

Use original product branding. Do not copy the reference product's name, logo, copy, or media.

## Evidence on Hand

The repository contains no product testimonials, verified customer counts, performance benchmarks, or approved promotional claims. Do not invent these. The inspected reference toolkit and its documentation are behavioral guidance, not evidence about this product.

The repository includes only starter icons and favicons. No approved product imagery or customer assets are available yet.

## Product Principles

1. Read a page only after the user acts, and keep page data on the user's device.
2. Help people study live designs rather than crawl websites or debug application code.
3. Make measured findings useful in the design and development tools people already use.
4. Keep the first release free, English only, and free of accounts and remote page telemetry.
5. Make the extension and public site accessible by default.

## Accessibility & Inclusion

The public site targets WCAG 2.2 AA. Extension controls must support keyboard use, visible focus, screen readers, and clear accessible names. Color information must not rely on color alone.
