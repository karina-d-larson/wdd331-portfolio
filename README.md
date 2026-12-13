# WDD 331R Portfolio

**Student:** Karina Larson  
**Semester:** Fall 2026  
**Live Site:** [View Site](https://karina-d-larson.github.io/wdd331-portfolio/)

## About

This repository is my portfolio for WDD 331R: Advanced CSS.
Each week new pages are added and styles updated as I work through the course assignments.

## Pages

### Portfolio

- [Home](index.html)
- [Resume](resume.html) — printable resume with accessible SVG icon system
- [Contact](contact.html)
- [Accessible SVG Icon System](resume.html)

### Course Work

- [BYU–Idaho Unofficial Homepage](Final/) — Final Project
- [Custom Properties and Nesting](unit-1/custom-properties/)
- [Layered Components](unit-2/layered-components/)
- [Visual Effects](unit-3/visual-effects/)
- [Editorial Grid Layout](unit-4/grid-layouts/editorial.html)
- [Responsive Card Grid](unit-4/grid-layouts/cards.html)
- [Unit 4A Grid Layouts](unit-4/grid-layouts/)
- [Subgrid Card Layout](unit-4/advanced/subgrid.html)
- [Container Queries](unit-4/advanced/container-demo.html)
- [Sticky Layouts](unit-4/advanced/sticky-demo.html)
- [Unit 4B Advanced Layouts](unit-4/advanced/)
- [Meaningful Motion](unit-6/motion/)

## Team Teaching

- [Advanced Gradients and @property](unit-3/gradients-advanced/)
- [Custom Media Queries](unit-2/custom-media-queries/)
- [Logical Properties and Writing Modes](unit-4/logical-properties/)
- [CSS Masonry Layout](unit-4/css-masonry-layout/)
- [Font Subsetting and Performance](unit-5/font-subsetting/)
- [Interpolate Size and Intrinsic Height Transitions](unit-5/interpolate-size/)
- [View Transitions API](unit-6/view-transitions/)
- [Scroll Galleries and SVG Controls](unit-6/scroll-gallery/)

## CSS Architecture

All authored CSS lives under the root `css/` directory. Pages load shared styles from `css/main.css`, then any page-specific sheet they need.

```text
css/
├── tokens/                 # Shared design tokens
│   ├── colors.css
│   ├── variables.css
│   └── breakpoints.css     # @custom-media breakpoint aliases (compiled demos)
├── base/                   # Reset + element defaults
│   ├── reset.css
│   └── elements.css
├── layout/                 # Shared + homepage layout
│   ├── shell.css           # Page shell, content width, page-header/footer
│   └── portfolio.css       # Homepage-only sections
├── components/             # Shared UI
│   ├── assignment-cards.css
│   ├── cards.css
│   ├── buttons.css
│   ├── forms.css           # Fields, checkbox choice row, field-sizing textarea
│   ├── theme-toggle.css
│   ├── site-nav.css
│   └── icons.css           # Shared .icon sizing for inline SVG sprites
├── utilities/
│   └── utilities.css
├── print.css               # @media print rules (final print cascade layer)
├── assignments/            # Loaded only by coursework / portfolio pages
│   ├── custom-properties.css
│   ├── visual-effects.css
│   ├── resume.css          # Resume screen styles (@layer components)
│   ├── contact.css         # Contact page note / status styles
│   ├── motion.css          # Unit 6A dashboard motion + View Transitions
│   ├── layered-components/
│   ├── grid-layouts/
│   │   ├── editorial.css
│   │   └── cards.css
│   └── advanced-layouts/
│       ├── subgrid.css
│       ├── container-demo.css
│       └── sticky-demo.css
├── team-teaching/          # Loaded only by Team Teaching demos
│   ├── gradients-advanced.css
│   ├── custom-media-queries.css
│   ├── logical-properties.css
│   ├── css-masonry-layout.css
│   ├── font-subsetting.css
│   ├── interpolate-size.css
│   ├── view-transitions.css
│   └── scroll-gallery.css
└── main.css                # Layer order + shared imports

js/
├── theme-preference.js
├── contact-form.js         # Demo contact submit guard (enables send after hookup)
├── assignments/
│   └── motion.js           # Unit 6A archive toggle + View Transitions
├── team-teaching/
│   ├── logical-properties.js
│   ├── css-masonry-layout.js
│   ├── font-subsetting.js
│   ├── interpolate-size.js
│   ├── view-transitions.js
│   └── scroll-gallery.js
└── vendor/                 # Third-party libraries (committed for GitHub Pages)
    ├── masonry.pkgd.min.js # Masonry.js v4.2.2
    └── masonry.LICENSE.txt # MIT license / attribution

resume.html                 # Printable resume + Lucide SVG sprite (screen + print.css)
contact.html                # Accessible contact form demo

unit-5/
└── interpolate-size/
    └── index.html          # Interpolate Size and Intrinsic Height Transitions demo

unit-6/
├── motion/
│   └── index.html          # Meaningful Motion dashboard (Unit 6A)
├── view-transitions/
│   └── index.html          # View Transitions API demo
└── scroll-gallery/
    └── index.html          # Scroll Galleries and SVG Controls demo

assets/
├── icons/
│   └── LICENSE-lucide.txt  # Lucide v0.468.0 ISC license notice
└── fonts/
    └── font-subsetting/    # Inter v4.1 baseline, WOFF2 subsets, and SIL OFL 1.1
        ├── Inter-Regular.woff2
        ├── Inter-Regular-latin.woff2
        ├── Inter-Regular-cyrillic.woff2
        ├── Inter-Regular-custom.woff2
        └── LICENSE.txt
```

### Cascade layers

`css/main.css` declares and imports layers in this order:

`tokens → base → layout → components → utilities → print`

Shared tokens, reset/base, shell layout, navigation, theme controls, cards, buttons, and forms load through `main.css` on every page that includes it. `css/print.css` is imported last in the `print` layer so print rules win over earlier layered sheets (including resume screen styles wrapped in `@layer components`).

### Assignment-specific styles

Coursework and portfolio pages add a second stylesheet only where needed:

- Unit 1 → `css/assignments/custom-properties.css`
- Unit 2 → `css/assignments/layered-components/main.css`
- Unit 3 → `css/assignments/visual-effects.css`
- Unit 4A → `css/assignments/grid-layouts/editorial.css` and `css/assignments/grid-layouts/cards.css`
- Unit 4B → `css/assignments/advanced-layouts/subgrid.css`, `container-demo.css`, and `sticky-demo.css`
- Resume → `css/assignments/resume.css`
- Contact → `css/assignments/contact.css`
- Unit 6A Meaningful Motion → `css/assignments/motion.css` (+ `js/assignments/motion.js`)

These sheets keep topic-specific or intentional overrides. They should not restate shared chrome already provided by `main.css`.

### Unit 4A and Unit 4B card grids

The original Unit 4A responsive card grid (`unit-4/grid-layouts/cards.html`) is preserved unchanged. The Unit 4B Subgrid enhancement lives on a separate page (`unit-4/advanced/subgrid.html`) so both assignments can be graded independently. The Subgrid page loads the Unit 4A card styles first, then progressively enhances with `grid-template-rows: subgrid` inside `@supports`; unsupported browsers keep the Flexbox card layout.

Container Queries demo uses `@container feature-container (min-width: 400px)` so the feature card switches from a stacked to a horizontal layout based on container width, not the viewport. Sticky Layouts uses `position: sticky` with `inset-block-start: var(--space-md)`. An earlier `overflow: hidden` on `.sticky-shell` made that wrapper the sticky scrollport and broke document-level stickiness; the fix uses `overflow: clip` instead, documented in `sticky-demo.css`.

### Team Teaching styles

Demo pages load `css/main.css` plus a demo sheet. Authored demo CSS stays under `css/team-teaching/`. Most demos load that authored sheet directly; demos that need Lightning CSS for unsupported features load the compiled output from `dist/` instead. Demo HTML lives in the matching unit directory (for example `unit-3/gradients-advanced/`, `unit-4/logical-properties/`, or `unit-4/css-masonry-layout/`). Demos reuse `.page-shell`, shared navigation, and the theme menu. The Logical Properties and CSS Masonry Layout demos use native CSS only—no compilation step.

### CSS Masonry Layout

`unit-4/css-masonry-layout/` compares four approaches with the same nine numbered cards:

1. Standard CSS Grid (gap problem)
2. CSS Columns (tighter packing; column-first keyboard order)
3. Masonry.js shortest-column packing
4. Native `display: grid-lanes` with progressive enhancement

**Masonry.js:** The demo hosts **Masonry PACKAGED v4.2.2** locally at `js/vendor/masonry.pkgd.min.js` (MIT License; see `js/vendor/masonry.LICENSE.txt`). It is loaded only on the masonry teaching page—no CDN and no jQuery. When the library is unavailable, `.msn-masonry` keeps a standard CSS Grid fallback.

**Native grid-lanes:** `.msn-native` defaults to `display: grid`. Inside `@supports (display: grid-lanes)`, it upgrades to `display: grid-lanes`. A CSS-only support indicator reports whether native masonry or the Grid fallback is active. This demo does **not** require CSS compilation.

### Font Subsetting and Performance

`unit-5/font-subsetting/` demonstrates WOFF2 font subsetting, conditional script loading with `unicode-range`, and native `font-display: block` vs. `font-display: swap` behavior using **Inter v4.1** (Regular, weight `400`, official unhinted web WOFF2 from [rsms/inter v4.1](https://github.com/rsms/inter/releases/tag/v4.1)), licensed under the **SIL Open Font License, Version 1.1** (`assets/fonts/font-subsetting/LICENSE.txt`, no Reserved Font Name).

**Query parameters for isolated testing:**

- `?font=full` (default), `?font=latin`, `?font=custom`, or `?font=off` (disables Section 3 font requests)
- `?language=en`, `?language=ru`, or `?language=both` (controls Section 4 `InterSplit` `unicode-range` samples; omit for inactive)
- `?display=block` or `?display=swap` (controls Section 5 `font-display` comparison; omit for inactive)
- Combine parameters for isolated DevTools Network measurements (for example `?font=off&language=ru`, `?font=off&language=both`, `?font=off&display=block`, or `?font=off&display=swap`).

**Reproducible subset generation (separate preparation step):**

Font subsetting is a one-time offline asset preparation step—it is **not** part of `pnpm build` and does not add Python dependencies to the portfolio build. Subsets were generated from `assets/fonts/font-subsetting/Inter-Regular.woff2` using `uv 0.13.10`, `Python 3.15.2`, `fontTools 4.69.1`, and `brotli 1.2.1`:

```powershell
uvx --from "fonttools[woff]" pyftsubset assets/fonts/font-subsetting/Inter-Regular.woff2 `
  --output-file=assets/fonts/font-subsetting/Inter-Regular-latin.woff2 `
  --flavor=woff2 --unicodes="U+0000-00FF,U+2000-206F" --layout-features="*" --name-IDs="*"

uvx --from "fonttools[woff]" pyftsubset assets/fonts/font-subsetting/Inter-Regular.woff2 `
  --output-file=assets/fonts/font-subsetting/Inter-Regular-cyrillic.woff2 `
  --flavor=woff2 --unicodes="U+0400-052F" --layout-features="*" --name-IDs="*"

uvx --from "fonttools[woff]" pyftsubset assets/fonts/font-subsetting/Inter-Regular.woff2 `
  --output-file=assets/fonts/font-subsetting/Inter-Regular-custom.woff2 `
  --flavor=woff2 --text="The quick brown fox jumps over the lazy dog. THE QUICK BROWN FOX JUMPS OVER THE LAZY DOG. 0123456789." `
  --layout-features="*" --name-IDs="*"
```

This demo uses native CSS only—no CSS compilation step.

### Interpolate Size and Intrinsic Height Transitions

`unit-5/interpolate-size/` demonstrates intrinsic height transitions (`height: 0` to `height: auto`) using native `<details>`/`<summary>` disclosures, a synchronized side-by-side comparison against the traditional `max-height: 1000px` workaround, and progressive enhancement notes.

- **Scoped keyword interpolation:** `:root { interpolate-size: allow-keywords; }` is declared only in `css/team-teaching/interpolate-size.css`, keeping shared portfolio styles unchanged.
- **Smooth opening and closing with `::details-content`:** Because native `<details>` immediately applies `content-visibility: hidden` to its content slot on close, the accordion progressively enhances inside `@supports (interpolate-size: allow-keywords) and selector(details::details-content)` to transition `height` alongside `content-visibility 0.35s allow-discrete` on `details::details-content`, while setting `.panel` to `height: auto; transition: none;` to avoid competing height transitions.
- **Minimal JavaScript scope:** `js/team-teaching/interpolate-size.js` is used solely to synchronize the Section 3 Expand/Collapse comparison button (`aria-expanded`, label state, and `inert` on collapsed panels). It does not control or animate the native `<details>` accordion, which works without JavaScript.
- **Fallback and reduced motion:** Browsers without keyword interpolation retain full native `<details>`/`<summary>` functionality with instant height changes, and a CSS-only `@supports` indicator reports feature support. `@media (prefers-reduced-motion: reduce)` disables transitions across `::details-content`, `.panel`, and both comparison panels.
- **No build step or dependencies:** This demo uses native CSS and vanilla JavaScript only—no CSS compilation and no additional dependencies are required.

### View Transitions API

`unit-6/view-transitions/` demonstrates the same-document View Transitions API through an interactive card-gallery-to-detail view with live mode and speed controls, lifecycle explanations, and progressive enhancement notes.

- **Transition modes:** Supports **No transition** (instantaneous DOM updates), **Default View Transition** (initial selection; browser-generated root crossfade via `document.startViewTransition()`), and **Named View Transition** (shared-element position, size, and appearance transitions for the selected card's visual and title).
- **Animation speeds:** Supports **Default speed** (initial selection; native browser timing) and **Slow motion** (`1.5s` with `cubic-bezier(0.22, 1, 0.36, 1)`), applied to both Default and Named View Transition modes while having no effect in No transition mode.
- **Dynamic element naming:** In Named View Transition mode, `js/team-teaching/view-transitions.js` assigns unique per-card `view-transition-name` values (`vt-visual-<id>` and `vt-title-<id>`) to the outgoing elements before snapshot capture and transfers them to the matching incoming elements during the DOM update callback, then clears all temporary names once the transition settles (including skipped or rejected transitions).
- **Pseudo-element customization:** `css/team-teaching/view-transitions.css` customizes `:root[data-vt-speed="slow"]::view-transition-group(*)`, `::view-transition-old(*)`, and `::view-transition-new(*)` so root and dynamically named groups stay synchronized with their old/new snapshot animations without manual transforms or JavaScript animation loops.
- **Accessibility and robustness:** Uses native `<button type="button">` cards, native `hidden` visibility (preserved by CSS so hidden views are never keyboard-focusable), focus transfer to `#vt-detail-title` on open and restoration to the selected card on **Back to Cards**, transition-in-flight locking to prevent overlapping transitions during rapid interactions, single-execution DOM update guards, and dual reduced-motion protection (both a JavaScript `prefers-reduced-motion: reduce` bypass and a CSS pseudo-element safeguard—slow motion never overrides reduced motion).
- **Progressive enhancement & cross-document scope:** Uses `typeof document.startViewTransition === "function"` feature detection with live status messaging and falls back to instantaneous DOM updates where unsupported. Section 5 explains cross-document transitions (`@view-transition { navigation: auto; }`) as an illustrative concept only—cross-document transitions are **not** implemented in this demo or enabled across the portfolio.
- **No build step or dependencies:** Uses native CSS and vanilla JavaScript only—no CSS compilation and no external assets or dependencies.

### Scroll Galleries and SVG Controls

`unit-6/scroll-gallery/` demonstrates a progressive horizontal scroll gallery with CSS scroll snapping, accessible inline SVG controls, smooth anchor navigation, overscroll containment, nested scroll chaining, and reduced-motion safeguards.

- **Mandatory scroll snapping & scroll padding:** `.sg-viewport` uses `overflow-x: auto`, `scroll-snap-type: x mandatory`, and `scroll-padding-inline: var(--space-xs)` paired with `scroll-snap-align: start` on `.sg-card-item` so responsive non-shrinking cards (`flex: 0 0 min(280px, 78vw)`) align consistently with the gallery's inline padding while preserving native scrollbar, touch, trackpad, and keyboard scrolling.
- **Accessible SVG buttons & dynamic stepping:** Previous and Next controls use native `<button type="button">` elements with `aria-label="Previous"` / `aria-label="Next"`, `aria-controls="sg-gallery-viewport"`, `44 × 44px` touch targets, and inline SVG chevrons (`aria-hidden="true"`, `focusable="false"`, `stroke="currentColor"`). On each activation, `js/team-teaching/scroll-gallery.js` recalculates the step distance from the first card's `offsetWidth` plus the `.sg-track` computed gap (`parseFloat()`), scrolls via `viewport.scrollBy()`, and updates start/end `disabled` boundary states on scroll and resize.
- **Independent demonstration settings:** Three gallery checkboxes (**Enable scroll snapping**, **Show SVG navigation controls**, and **Enable smooth scrolling**), enabled by default, toggle data attributes independently so free scrolling, snapping, SVG controls, and smooth scrolling can be demonstrated one layer at a time.
- **Smooth anchor navigation & horizontal overscroll containment:** In-page anchor links navigate between the gallery and lower sections with `scroll-margin-block-start` on `.sg-section` and `@media (prefers-reduced-motion: no-preference) { html { scroll-behavior: smooth; } }`. The gallery viewport uses `overscroll-behavior-x: contain` to prevent horizontal overscroll chaining without restricting vertical page scrolling.
- **Nested scroll chaining demonstration:** Section 5 provides genuinely scrollable nested outer (background page) and inner (modal/drawer) vertical containers with a **Prevent scroll chaining** checkbox toggling `overscroll-behavior: contain` vs. `overscroll-behavior: auto` and a passive scroll position readout (no simulated wheel handlers).
- **Dual reduced-motion guards:** Both CSS (`@media (prefers-reduced-motion: no-preference)`) and JavaScript (`window.matchMedia("(prefers-reduced-motion: reduce)").matches` checked on every button activation) guard smooth scrolling so OS reduced-motion preferences always override the smooth-scrolling checkbox without requiring a page reload, while keeping scroll snapping and gallery navigation fully functional.
- **No build step or dependencies:** Uses native CSS and vanilla JavaScript only—no CSS compilation and no additional dependencies or external image assets are required.

### Shared content cards (logical properties)

`css/components/cards.css` uses logical block-edge properties for shared `.page-shell` content cards (`margin-block-end`, `margin-block-start`, `padding-block-start`, and `border-block-start`). In horizontal writing mode the LTR appearance matches the previous physical top/bottom rules; under alternate writing modes those edges follow the block axis.

### Breakpoint tokens

`css/tokens/breakpoints.css` defines shared `@custom-media` aliases (for example `--tablet`). Compiled demos import this file so multiple components can share one named breakpoint. It is **not** imported into uncompiled `css/main.css`, because browsers do not yet support `@custom-media` natively.

After changing a custom media definition in `breakpoints.css` (or any sheet that depends on it), run `pnpm build` so `dist/custom-media-queries.css` stays in sync. Include the generated `dist/custom-media-queries.css` when deploying to GitHub Pages—the deploy workflow copies the repo as-is and does not run the build.

## Themes

The site supports **Light**, **Dark**, and **System** preferences.

- Semantic colors and `light-dark()` values: `css/tokens/colors.css`
- Theme UI: `css/components/theme-toggle.css`
- Persistence: `js/theme-preference.js` (`localStorage`)

Color tokens start from OKLCH accent seeds (primary purple `--seed-accent`, optional teal `--seed-secondary-accent`) plus hex seeds for background, text, and borders. Kept accent ramp steps (`--accent-200`, `--accent-700`, `--accent-800`) feed chrome and visual-effects mixes. Semantic `--color-*` tokens wrap seeds in `light-dark()` so one stylesheet serves all three preferences.

Prefer semantic tokens (`--color-text`, `--color-accent`, `--color-surface`, and so on) instead of hardcoded light/dark colors.

## Design token conventions

Shared tokens live in `css/tokens/` (`colors.css` for color/theme values, `variables.css` for spacing, type, radii, motion, and layout).

- Prefer `--space-*` for authored spacing. `--spacing-*` remains the px source behind those aliases.
- Prefer `--color-accent*` for interactive color. Keep `--color-focus` for focus rings (may share the accent value).
- Prefer semantic typography tokens (`--font-size-body`, `--font-size-heading-*`, `--font-family-*`, `--font-weight-*`, `--line-height-*`) over hardcoded type values.
- Assignment-specific tokens and overrides stay in that assignment’s stylesheet (for example Unit 1 `custom-properties.css`, Unit 2 `layered-components/tokens/`, Unit 3 effect tokens in `visual-effects.css`).
- Demo-specific custom properties stay in the matching `css/team-teaching/` sheet.

### Unit 5B token audit

Shared token inventory after resume/contact work and cleanup:

| File | Before | After |
|------|--------|-------|
| `variables.css` | 53 | **48** |
| `colors.css` | 51 | **35** |
| **Total** | **104** | **83** |

Removed orphans and consolidated aliases included unused header/legacy type aliases (`--header-bg`, `--font-size-base`, `--font-size-h1|h2|h3`, `--font-body`), unused accent mid-ramp and secondary ramp steps, `--color-secondary-accent-hover` / `--seed-secondary-accent-hover`, and legacy `--color-primary*` after migrating consumers to `--color-accent*`. Authored spacing references were standardized to `--space-*`.

**Intentional distinctions retained:** modular scale steps vs semantic size roles; caption vs label line heights (same numeric value, different roles); link / focus / accent color roles; color seeds vs semantic `light-dark()` tokens; `--spacing-*` sources vs `--space-*` aliases; distinct elevation roles (`--shadow-sm`, `--shadow-md`, `--shadow-card`, `--shadow-raised`, `--shadow-lg`); semantic `--color-secondary-accent`.

## Typography system

Shared typography tokens live in `css/tokens/variables.css`. The shared Inter face is declared in `css/main.css` (after the `@import` list so cascade-layer imports stay valid).

### Modular scale

- **Ratio:** major third (`1.25`) with a **1rem (16px)** base.
- **Seven steps:** `xs`, `sm`, `md`, `lg`, `xl`, `2xl`, `3xl`.
- **Readability adjustments:** supporting steps stay fixed; larger steps use softened mobile minima while desktop maxima follow the 1.25 progression.

| Step | Behavior | Size at 16px root |
|------|----------|-------------------|
| `xs` | Fixed | 12.8px (`0.8rem`) |
| `sm` | Fixed | 14.4px (`0.9rem`) |
| `md` | Fixed | 16px (`1rem`) |
| `lg` | Fluid | 18px → 20px |
| `xl` | Fluid | 22.5px → 25px |
| `2xl` | Fluid | 28.125px → 31.25px |
| `3xl` | Fluid | 35.15625px → 39.0625px |

### Fluid sizing

Fluid steps interpolate across a **320px–1120px** viewport range with `clamp()`.

- Slope: `(Smax - Smin) / (1120 - 320)`
- Preferred value: `(slope * 100)vw + (Smin - slope * 320)` (mins/maxes in `rem`)

**Example (`lg`, 18px → 20px):**  
slope = `(20 - 18) / 800 = 0.0025` → preferred = `0.25vw + 1.075rem` →  
`clamp(1.125rem, 0.25vw + 1.075rem, 1.25rem)`.

Outside 320–1120px, `clamp()` holds the min or max. Fixed `xs`–`md` steps keep captions, labels, and body copy stable.

### Semantic roles

| Role | Token | Maps to |
|------|-------|---------|
| Caption | `--font-size-caption` | `xs` |
| Label | `--font-size-label` | `sm` |
| Body | `--font-size-body` | `md` |
| Heading sm / md / lg | `--font-size-heading-sm\|md\|lg` | `lg` / `xl` / `2xl` |
| Display | `--font-size-display` | `3xl` (homepage hero / prominent intros) |

Also defined:

- **Families:** `--font-family-body` (Inter + system fallback), `--font-family-heading` (`system-ui, sans-serif`), `--font-family-mono`, plus `--font-family-sans` → body.
- **Weights:** `--font-weight-regular` (400), `--font-weight-semibold` (600), `--font-weight-bold` (700).
- **Line heights:** `--line-height-caption|label|body|heading|display`.

Note that `--font-size-md` is the **1rem** scale mid step (it previously meant ~1.6rem). Legacy `--font-size-base`, `--font-size-h*`, `--font-body`, and `--color-primary*` aliases were removed in Unit 5B after consumers migrated to semantic names.

### Web font

- Self-hosted **Inter Regular 400** from `assets/fonts/font-subsetting/Inter-Regular.woff2` (Inter v4.1; **SIL OFL 1.1**, see `assets/fonts/font-subsetting/LICENSE.txt`).
- Declared once in `css/main.css` with `font-display: swap`.
- Body stack: `"Inter", system-ui, sans-serif`.
- Headings use the system UI stack so display type stays distinct from body Inter.
- The Font Subsetting teaching demo keeps its own face names and loading experiments; it does not replace the shared portfolio face.

### Intentional assignment exceptions

- **Unit 1** overrides `--font-family-body` locally to a system stack for the activity board.
- **Unit 2 Layered Components** overrides `--font-family-body` to a richer system stack for that assignment.
- **Unit 3 Visual Effects** keeps an assignment-local `--ve-font-size-lead: 1.6rem` so the former shared ~1.6rem lead size remains intentional there.
- Team-teaching demos may keep demo-specific type rules in `css/team-teaching/`.

## Resume and print CSS

`resume.html` is a permanent portfolio page using `.page-shell`, shared portfolio navigation, theme controls, and `css/assignments/resume.css` for screen layout.

### Accessible SVG icon system

The resume embeds one hidden inline SVG sprite (first child of `body`) with **eight** Lucide **v0.468.0** `<symbol>` definitions (`user-round`, `graduation-cap`, `briefcase-business`, `folder-code`, `code-xml`, `award`, `linkedin`, `github`). Decorative section heading icons and icon-only LinkedIn/GitHub controls reference those symbols with `<use href="#…">`. Shared sizing lives in `css/components/icons.css` (`.icon`), imported by `css/main.css`.

- Decorative SVGs use `aria-hidden="true"` and `focusable="false"`
- Icon-only professional links expose accessible names via `aria-label` (LinkedIn profile / GitHub profile)
- Screen print labels (`.resume-print-label`) stay visually hidden; print CSS reveals them and hides icons
- Strokes use `currentColor` so icons follow light/dark accent/text colors without hardcoded fills
- Icon paths and ISC license notice: Lucide v0.468.0 — see `assets/icons/LICENSE-lucide.txt` and https://github.com/lucide-icons/lucide/tree/0.468.0

Shared print rules live in `css/print.css`, imported by `css/main.css` into the final **`print`** cascade layer and wrapped in `@media print`:

- US Letter `@page` with sensible margins
- White background and high-contrast black text (theme-independent; `print-color-adjust: exact` not required)
- Fixed `pt` typography (about 22pt name, 13pt section headings, 11–12pt entry headings, 11pt body)
- Portfolio navigation, theme controls, and the Print Resume button are hidden on paper
- Professional and project link `href` values surfaced with `::after`
- Icons hidden; `.resume-print-label` text shown so LinkedIn/GitHub remain readable before printed URLs
- `break-inside: avoid` on `.resume-entry`; headings kept with following content where possible
- `orphans` / `widows: 3` on body text containers
- Skill chips flatten to a compact wrapping list

Resume screen styles are authored inside `@layer components` so layered print rules can override them.

## Contact form

`contact.html` demonstrates an accessible contact pattern (not a live messaging service):

- Labeled name, email, message, optional consent checkbox, and submit control
- Shared `forms.css` patterns plus `field-sizing: content` on the textarea with min/max height and `resize: vertical` fallback
- Global / reinforced `accent-color: var(--color-accent)` so the native checkbox uses the brand accent when checked
- Native HTML constraint validation preserved
- Submit starts **disabled** and is enabled only after `js/contact-form.js` registers `preventDefault`, with a `<noscript>` explanation so no-JS browsers cannot POST or place values in the URL
- Accessible `role="status"` / `aria-live="polite"` confirmation that nothing was transmitted

## Meaningful Motion (Unit 6A)

`unit-6/motion/` is an activity dashboard that practices explicit transitions, a status-badge keyframe, reduced-motion containment, and a View Transitions choose-topic toggle.

### Architecture notes (intentional starter deviations)

The instructor starter HTML referenced local CSS/JS beside the page. This portfolio keeps authored assets centralized:

- Styles: `css/main.css` + `css/assignments/motion.css`
- Script: `js/assignments/motion.js` (defer)

The shared portfolio navigation sits above the dashboard header. The dashboard menu retains its demo styling and its Home and Contact links now lead to the portfolio pages. Archive state (hidden cards, pressed state, and button label) is applied at runtime.

### Interaction transitions

All transitions name properties explicitly — no `transition: all`.

| Control | Properties | Timing |
|---------|------------|--------|
| Nav links | `color` | 240ms out → 120ms in, `ease-out` |
| `.nav-cta` | `background-color`, `color` | 240ms out → 120ms in, `ease-out` |
| Primary button | `background-color`, `border-color`, `color`, `transform` | 240ms out → 120ms in, `ease-out` (+ subtle lift) |
| Secondary button | `background-color`, `border-color`, `color` | 240ms out → 120ms in, `ease-out` |
| Ghost button | `background-color`, `color` | 240ms out → 120ms in, `ease-out` |
| Cards | `transform`, `box-shadow`, `border-color` | 240ms out → 120ms in, `ease-out` (hover + `:focus-within`) |
| `.card-link` | `color`, `text-underline-offset` | 180ms out → 120ms in, `ease-out` |

Static color, border, and focus-ring feedback live outside the motion query so they remain available under reduced motion.

### Status badge keyframe

`.status-badge` uses a gentle `status-pulse` animation (`transform: scale()` and `opacity` only) at **2.2s**, `ease-in-out`, **infinite alternate**. Under reduced motion the badge stays visibly styled (teal “Live” chrome) without continuous animation.

### Reduced-motion containment

Motion transitions, lifts, and the badge animation are gated with `@media (prefers-reduced-motion: no-preference)`. A narrow `@media (prefers-reduced-motion: reduce)` block resets shared `.btn` transitions and clears card/badge transforms/animations so inherited shared motion does not leak through.

### View Transitions archive toggle

`js/assignments/motion.js` wires the existing **View Archive** button:

- Default view: all six cards
- Archive view: only Complete-tagged cards (three)
- Toggle restores the full dashboard; visible label swaps to **Show all** with `aria-pressed` synchronized
- When `document.startViewTransition` is available and reduced motion is off, the DOM update runs inside a View Transition (**280ms** via `--motion-vt`)
- Unique `view-transition-name` values identify participating cards; `[hidden]` cards use `view-transition-name: none` and are removed from layout/tab order
- Immediate DOM updates (no animation) when the API is missing or `prefers-reduced-motion: reduce`; VT pseudo-element animations are also forced off under reduce

## URL convention

Use **trailing-slash directory URLs** in markup for coursework and demos (for example `unit-3/gradients-advanced/`) so relative assets resolve from the directory, not the parent folder. GitHub Pages serves those paths as real directories with `index.html`.

## Local development and build

This project uses **pnpm** and **Lightning CSS**. Pages load shared authored CSS from `css/main.css`. Lightning CSS also produces tracked build output under `dist/`.

```bash
pnpm install
pnpm build
pnpm preview
```

`pnpm build` runs three scripts:

1. **`build:nav`** — updates the static portfolio navigation in authored pages from `scripts/portfolio-nav.html`.
2. **`build:shared`** — bundles and minifies `css/main.css` (and every sheet it imports) into `dist/styles.css`. This file is the Architecture and Build assignment receipt. Live pages continue to load `css/main.css`; they do not switch to the minified bundle.
3. **`build:custom-media`** — compiles `css/team-teaching/custom-media-queries.css` into `dist/custom-media-queries.css` with `--custom-media`, `--bundle`, and `--targets "defaults"`. That step expands `@media (--tablet)` aliases into standard media queries for the Custom Media Queries demo, which loads the compiled sheet from `dist/`.

Whenever you change shared CSS under `css/` (especially files imported by `main.css`), `@custom-media` definitions, or the Custom Media Queries demo source, run `pnpm build` again before previewing or deploying.

### Shared navigation and local preview

Edit `scripts/portfolio-nav.html` to change the shared navigation, then run `pnpm build:nav`. For a new page, add the `portfolio-nav:start` and `portfolio-nav:end` HTML comments in its body and give its main landmark `id="main-content" tabindex="-1"`. Use `node scripts/generate-nav.cjs --check` to check generated markup.

`pnpm preview` serves the site at `http://127.0.0.1:3000/` and `http://127.0.0.1:3000/wdd331-portfolio/`. The second URL mirrors the GitHub Pages repository prefix. Directories redirect to URLs ending in a slash, and individual files retain their `.html` paths.

Commit `pnpm-lock.yaml` so dependency versions stay consistent. Commit both generated files — `dist/styles.css` and `dist/custom-media-queries.css` — so GitHub Pages can serve the custom-media demo stylesheet and the shared build receipt remains in the repository (the deploy workflow does not run `pnpm build`).
