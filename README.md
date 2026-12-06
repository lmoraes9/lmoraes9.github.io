# lmoraes9.github.io

Personal portfolio — [lmoraes9.github.io](https://lmoraes9.github.io)

Single static page, no build step and no dependencies: one `index.html` with inline CSS and
vanilla JavaScript, plus project screenshots in `img/`. Fonts come from Google Fonts; everything
else is in the repository.

- **Direction:** Swiss grid and heavy display type on a dark ground, with live data motifs
  (animated counters, a canvas bar-grid behind the hero) borrowed from an analyst's screen.
- **Structure:** work → the measured case study → skills and tools → career → education → contact.
- **Images:** each project card carries a real screenshot, composited to a 1600×900 WebP so the
  grid stays even whether the source is a phone screen or a dashboard.
- **Motion:** scroll reveals, counters and chart fills are armed only when the browser can
  animate them, so the page is complete without JavaScript and respects `prefers-reduced-motion`.
  The hero canvas runs at 24fps and pauses when it is off-screen or the tab is hidden.
- **Deploy:** GitHub Pages, from `main` at the repository root. Push to publish.
