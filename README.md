# lmoraes9.github.io

Personal portfolio — [lmoraes9.github.io](https://lmoraes9.github.io)

Static pages, no build step and no dependencies: hand-written HTML, one shared stylesheet and one
shared vanilla-JavaScript file, plus project screenshots in `img/`. Fonts come from Google Fonts; everything
else is in the repository.

- **Direction:** Swiss grid and heavy display type on a dark ground, with real data
  as the decoration. The hero globe and the hourly chart are not pictures: they load `globe.js` and the
  JSON that [clt-flight-delays](https://github.com/lmoraes9/clt-flight-delays) publishes on the same
  origin, so they move when that pipeline does. If it is unreachable the globe is removed and the chart
  falls back to a screenshot.
- **Structure:** `index.html` is work → skills and tools → career → education → contact.
  Each project also has its own page under `work/`, linked from the card: the problem, what I
  built, the numbers and the stack. The measured Genie experiment lives on `work/olist-genie.html`,
  where it belongs, rather than floating loose on the home page.
- **Role filter:** the work grid can be narrowed to data and BI or to AI-assisted development.
- **Shared assets:** `style.css` and `site.js` are loaded by every page, so the detail pages
  inherit the grid, the reveals and the carousel for free. Both are linked with a `?v=` query, which
  is the whole cache-busting strategy.
- **Images:** each project card carries real screenshots, composited to 1600×900 WebP so the
  grid stays even whether the source is a phone screen or a dashboard. Cards with more than one
  screenshot become a carousel: native CSS scroll-snap does the swiping, and the script only adds
  arrows, dots and the counter, so every image is still reachable with JavaScript off.
- **Motion:** scroll reveals, counters and chart fills are armed only when the browser can
  animate them, so the page is complete without JavaScript and respects `prefers-reduced-motion`.
  The hero globe runs at 30fps and pauses when it is off-screen or the tab is hidden.
- **Marks:** `icons.svg` is a single sprite of `<symbol>` elements, referenced with
  `<use href="icons.svg#id">` and filled with `currentColor`, so an icon inherits whatever
  state its row is in and there is one hover rule rather than two. Brand marks come from
  [Simple Icons](https://simpleicons.org) (CC0 1.0); the trademarks belong to their owners and
  are used only to identify the technology. Microsoft, Amazon and Tableau marks are not
  published for reuse, so those entries take a hand-drawn category glyph instead of a
  lookalike, and past employers other than Ford take a monogram. One map in the generator
  feeds both the skills grid and the project tags, so a technology cannot appear with two
  different icons on two pages.
- **Deploy:** GitHub Pages, from `main` at the repository root. Push to publish.
