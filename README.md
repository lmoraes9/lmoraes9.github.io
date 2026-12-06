# lmoraes9.github.io

Personal portfolio — [lmoraes9.github.io](https://lmoraes9.github.io)

Single static page, no build step and no dependencies: one `index.html` with inline CSS and
vanilla JavaScript. Fonts come from Google Fonts; everything else is in the file.

- **Direction:** Swiss grid and heavy display type on a dark ground, with live data motifs
  (animated counters, a canvas bar-grid behind the hero) borrowed from an analyst's screen.
- **Motion:** scroll reveals, counters and chart fills are armed only when the browser can
  animate them, so the page is complete without JavaScript and respects `prefers-reduced-motion`.
- **Deploy:** GitHub Pages, from `main` at the repository root. Push to publish.
