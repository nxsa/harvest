# Extension tools

## At a glance

| # | Feature | Phase | Status |
|---|---|---|---|
| 5 | Activation and Inspector | Slice 1 | planned |
| 6 | Copy to Figma | Slice 2 | planned |
| 7 | Measurement | Slice 3 | planned |
| 8 | Code export | Slice 3 | planned |
| 9 | DESIGN.md export | Slice 3 | planned |
| 10 | Responsive mode | Slice 4 | planned |
| 11 | Capture all | Slice 4 | planned |
| 12 | Colors and color picker | Slice 5 | planned |
| 13 | Fonts | Slice 5 | planned |
| 14 | Assets | Slice 5 | planned |
| 15 | Animations | Slice 5 | planned |
| 16 | Layout grid | Slice 5 | planned |
| 17 | Page info | Slice 5 | planned |

## Slice 1: activation and inspection

### 5. Activation and Inspector · needs a decision · planned

Turn the extension on only after a user action, then inspect a real element on a normal web page. This is the first end to end slice and the manual first task success check.
**Done when:** a user can activate the Shadow DOM overlay, hover and select an element, read its key computed styles, pin a card, pause to use page controls, and exit without sending page content to a server.
* [ ] Design activation and Inspector behavior: `/architect activation and Inspector`

## Slice 2: Figma copy

### 6. Copy to Figma · needs a decision · planned

Copy a whole page or a selected section to Figma as editable layers. This is the first high risk integration to validate after the page overlay works.
**Done when:** copied pages and sections paste as editable frames at supported widths, with text, images, layout, right to left content, and a clear fallback when content cannot become native layers.
* [ ] Design Copy to Figma: `/architect Copy to Figma`

## Slice 3: measurement and code exports

### 7. Measurement · needs a decision · planned

Measure the size, alignment, and distance between page elements in CSS pixels.
**Done when:** users can select one element, hover another, see the gaps and rulers, and measure inside responsive screens.
* [ ] Design measurement: `/architect measurement`

### 8. Code export · needs a decision · planned

Export a selected element or section as Tailwind, HTML, React, Vue, or Elementor, then inspect the live preview and match score.
**Done when:** the supported formats preserve documented styles and states, show the preview and differences, and copy or download the result without exporting site JavaScript.
* [ ] Design code export: `/architect code export`

### 9. DESIGN.md export · needs a decision · planned

Read computed design tokens and produce a compact DESIGN.md for a coding agent.
**Done when:** the file includes measured color, type, spacing, component, motion, and layout guidance, and users can copy it without sending page data to a server.
* [ ] Design DESIGN.md export: `/architect DESIGN.md export`

## Slice 4: responsive quality checks

### 10. Responsive mode · needs a decision · planned

Show one page at several device widths with synchronized scrolling and interaction.
**Done when:** users can add, resize, and remove device views, test widths from the supported range, and receive a clear message when a site cannot render in a frame.
* [ ] Design responsive mode: `/architect responsive mode`

### 11. Capture all · needs a decision · planned

Take full page screenshots for the screens open in Responsive mode.
**Done when:** users can capture one screen or all screens, save PNGs in a ZIP or copy them to Figma, cancel work, and see when a capture stops early.
* [ ] Design Capture all: `/architect Capture all`

## Slice 5: page analysis tools

### 12. Colors and color picker · needs a decision · planned

List page colors and let users pick a pixel or extract a palette from an image.
**Done when:** users can copy a page color, pixel color, or image palette in the documented output formats.
* [ ] Design color tools: `/architect colors and color picker`

### 13. Fonts · needs a decision · planned

Show font families, weights, sizes, files, and where each font is used.
**Done when:** users can track visible uses, inspect font details, and follow a link when a font has a public source.
* [ ] Design font inspection: `/architect fonts`

### 14. Assets · needs a decision · planned

List images, backgrounds, SVGs, and video media, including lazy or hidden assets.
**Done when:** users can preview an asset, copy an SVG, download one file, or download the page assets in a ZIP with useful names.
* [ ] Design asset inspection: `/architect assets`

### 15. Animations · needs a decision · planned

List significant page animations with previews and copyable timing, easing, keyframes, and CSS.
**Done when:** users can inspect and copy one animation or the curated page list, with a clear empty state when none are found.
* [ ] Design animation inspection: `/architect animations`

### 16. Layout grid · needs a decision · planned

Infer and overlay column, row, and square grids on the page.
**Done when:** users can edit grid settings, compare the overlay with a design frame, and keep settings between sessions without persisting page content.
* [ ] Design layout grid: `/architect layout grid`

### 17. Page info · needs a decision · planned

Show the page's social preview, metadata, resource weight, and detected technologies.
**Done when:** users can inspect and copy the page's metadata and see the resource breakdown from the page open in their browser.
* [ ] Design page info: `/architect page info`
