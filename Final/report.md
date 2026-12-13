# Build an Unofficial Homepage Report — Working Draft

## Site Details
- Live page: to be verified after deployment.
- Source: to be linked after commit.
- Project location: `Final/` (chosen instead of the assignment's `unit-7/reimagined-home/`).

## Brand Decisions
- Brand Blue: #006EB6; supporting blue: #214491; light blue: #A0D4ED.
- Official logo artwork is available in assets/images; do not redraw or recolor it.
- Planned font substitutes: Plus Jakarta Sans and Open Sans. Loaded from Google Fonts with system sans-serif fallbacks.
- Sources: https://www.byui.edu/branding/ and https://www.byui.edu/

## One Dark-Mode Choice
Planned: charcoal surfaces, light text, Brand Blue accents, and full-color photography.

## Where Course Techniques Show Up
Foundation: required shared css/main.css followed by scoped final CSS; shared spacing tokens and existing theme-preference behavior.
Planned: responsive grid/flex layouts, scroll snapping on mobile videos, masonry-style desktop composition, animated gradient bubble, focus-visible and reduced-motion handling.

## Catalog Feature
Visitors can reach the unofficial homepage through the Final Project card near the beginning of the Course Work section on my portfolio homepage.

## Build Notes
Stitch exports remain outside the repository as visual references. This is one responsive page, not separate light/dark/mobile/desktop documents. The header, hero, quick links, discipleship, and academics sections are implemented.

## Header and Hero Build
Implemented: official logo artwork (original blue artwork in both themes, with a white backing in Dark), responsive primary navigation with Escape-to-close, light/dark/system selection, decorative muted hero footage with pause/play control, reduced-motion/save-data default poster, and six official quick links. Motion pauses when the hero is out of view or the tab is hidden.

## Discipleship and Academics
The mobile layout stacks copy and media, with a photo above the alumni quote. Wider screens place copy beside media, then place the alumni portrait beside the quote. Both photos are local BYU-Idaho WebP assets listed in assets/sources.json. The alumni graphic is cropped to the photograph in CSS, and the quote and attribution are available as HTML text.

## Student Stories

The five stories follow the official BYU–Idaho homepage order. The homepage player metadata ties each title to its video and poster. The individual full-story links use the university’s original Brightspot MP4 URLs, and all five returned HTTP 200 with an MP4 content type. The URLs and filenames are recorded in `assets/sources.json`. No destination is unresolved. [Official BYU–Idaho homepage](https://www.byui.edu/)

On smaller screens, the native scroll-snap strip shows one main card and a preview of the next. Previous/Next controls and a visible position indicator follow the scroll position. At 64rem, an explicitly placed three-column grid uses varied row spans while keeping keyboard order aligned with the visual reading order. Captions stay on a bottom gradient over stable media frames. Posters and full-story links are present in the HTML for use without scripts.

Videos are assigned a source only when they qualify for playback. The mobile strip plays the substantially visible active card, and the desktop grid uses hover or focus, with explicit preview controls on touch-capable desktop layouts. The section plays one muted preview at a time and preserves its pause choice independently of the hero. Reduced motion and Save-Data start paused, and offscreen or hidden-page previews stop. The local preview server serves MP4s for the existing hero and the new stories.

Chromium verification covered 320, 390, 768, 1024 and 1440px in Light, Dark and Auto at both local URL bases. All five posters decoded, all five local videos played, and no page-wide horizontal overflow or uncaught browser exceptions were observed. Tests exercised swipe and scroll, both carousel buttons, endpoint states, focus retention, hover and focus playback, the wide-layout touch button, pause persistence, out-of-view pausing, reduced-motion changes and instant paging, Auto with an emulated dark OS, and manual hero playback. Save-Data and the tab-visibility handler used simulated browser state. Touch ran in Chromium emulation. The section has not been deployed.

## Find Your Fun

The section follows Student Stories. It uses the downloaded I-Night and mountain-biking photos with their original source records. Student Life and Housing link to BYU–Idaho. The outdoor link follows Visit Idaho’s eastern region guide linked from BYU–Idaho’s Student Life page. [BYU–Idaho homepage](https://www.byui.edu/) · [Student Life](https://www.byui.edu/student-life) · [Visit Idaho](https://visitidaho.org/regions/east/)

The page starts with both content cards available in HTML. After initialization, a real button opens them inline and removes the bubble stage. The rim uses a conic gradient with a registered angle and a four-second reflection that starts on first visibility. A 240ms scale and fade accompanies activation, with a timeout and cancellation path to finish the reveal. Reduced motion removes both effects. Focus moves to Life on Campus without scrolling. The expanded cards stack on mobile and sit side by side from 48rem.

Chromium passed 30 viewport, URL-base and theme combinations across 320, 390, 768, 1024 and 1440px, with no horizontal overflow during activation. Both local images decoded. Mouse, Enter, Space, rapid activation, emulated touch, Auto with a dark system scheme, immediate reduced-motion reveal, and disabled JavaScript passed. Existing menu, theme persistence, hero and story-preview controls passed smoke checks. No uncaught browser exceptions were observed. Touch was emulated and the change remains local.

## News, What’s Next, and Footer

News uses three dated article cards from the [BYU–Idaho homepage](https://www.byui.edu/) and links to the [official newsroom](https://www.byui.edu/newsroom/). Sources, dates, and destinations were checked December 12, 2026.

- [Sean R. Dixon to Speak at Fall Commencement](Sean R. Dixon will address graduating students at the December 17 commencement in the BYU-Idaho Center.) — December 10, 2026.
- [Country Rascal Flatts Coming to BYU-Idaho This Spring](Rascal Flatts will perform at the BYU-Idaho Center on March 20, 2027.) — November 18, 2026.
- [A Professor’s Guidance Opened the Door to Prestigious Graduate Program](A conversation with a business professor encouraged Brian Ellis to consider graduate school sooner and pursue an opportunity at the University of Chicago Booth School of Business.) — November 13, 2026.

News reuses the downloaded Sean R. Dixon photo and adds resized official photos for Rascal Flatts and Brian Ellis. Both new files are recorded in `assets/sources.json`. What’s Next uses the existing button treatment and official Apply, Request More Info, and Campus Tours destinations. The complete footer uses the existing campus aerial and unmodified white logo, with the university contact and resource links in Brand Blue and the coursework identity and portfolio link in the darker band. The address, phone, and email match the official homepage. These sections use the existing typography and work without additional JavaScript.

Chromium passed 30 local checks across 320, 390, 768, 1024, and 1440px in Light, Dark, and Auto at both URL bases. All five new section image placements decoded. Heading and action sizing, section order, keyboard focus on the news links, mobile attribution, and both portfolio return links passed. All external HTTPS destinations in the three sections returned 200 after redirects. White footer text measured 5.38:1 on Brand Blue and 16.22:1 on the lower band. Secondary action text measured 5.06:1 in Light and 9.49:1 in Dark. Menu, hero, student preview/pause, bubble, Auto with emulated dark OS, and disabled JavaScript passed smoke checks. No uncaught browser exceptions were observed. Browser checks used Chromium, and the page has not been published.

## Heading and Header Logo Polish

The six major content headings use Brand Blue in Light and a lighter blue mixed from the same brand seed in OKLCH in Dark. They keep their existing sizes and Plus Jakarta Sans, with weight 700 and a 1.15 line height. The hero, video captions, and footer retain white text. The original blue header logo is now the only header image in both themes. A white backing in Dark keeps the artwork readable without a filter or color change. Its artwork dimensions and aspect ratio are preserved, and the original white footer logo remains in use.

Chromium verified 30 width, theme, and URL-base combinations. The minimum measured heading contrast was 5.06:1 in Light and 6.96:1 in Dark. Headings wrapped without clipping, the header controls fit from 320px upward, and the single blue logo retained its intrinsic proportions. Keyboard focus, Auto with an emulated dark OS, the menu, hero, student-preview pause, bubble, and no-JavaScript rendering passed smoke checks. No page-wide overflow or uncaught browser exceptions were observed. Browser testing was local and limited to Chromium.
