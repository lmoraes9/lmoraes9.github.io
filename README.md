# lmoraes9.github.io

Personal portfolio — [lmoraes9.github.io](https://lmoraes9.github.io)

Static pages, no build step and no dependencies: hand-written HTML, one shared stylesheet and one
shared vanilla-JavaScript file, plus project screenshots in `img/`. Fonts come from Google Fonts; everything
else is in the repository.

- **Direction:** Swiss grid and heavy display type on a dark ground, with live data motifs
  (animated counters, a canvas bar-grid behind the hero) borrowed from an analyst's screen.
- **Structure:** `index.html` is work → skills and tools → career → education → contact.
  Each project also has its own page under `work/`, linked from the card: the problem, what I
  built, the numbers and the stack. The measured Genie experiment lives on `work/olist-genie.html`,
  where it belongs, rather than floating loose on the home page.
- **Shared assets:** `style.css` and `site.js` are loaded by every page, so the detail pages
  inherit the grid, the reveals and the carousel for free. Both are linked with a `?v=` query, which
  is the whole cache-busting strategy.
- **Images:** each project card carries real screenshots, composited to 1600×900 WebP so the
  grid stays even whether the source is a phone screen or a dashboard. Cards with more than one
  screenshot become a carousel: native CSS scroll-snap does the swiping, and the script only adds
  arrows, dots and the counter, so every image is still reachable with JavaScript off.
- **Motion:** scroll reveals, counters and chart fills are armed only when the browser can
  animate them, so the page is complete without JavaScript and respects `prefers-reduced-motion`.
  The hero canvas runs at 24fps and pauses when it is off-screen or the tab is hidden.
- **Deploy:** GitHub Pages, from `main` at the repository root. Push to publish.
