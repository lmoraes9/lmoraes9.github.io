(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.getElementById("yr").textContent = new Date().getFullYear();

  /* reveal on scroll — armed only when we can actually animate, so the page
     is complete for a reader with no JS or with reduced motion */
  if (!reduce && "IntersectionObserver" in window) {
    document.body.classList.add("armed");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: .15, rootMargin: "0px 0px -8% 0px" });
    document.querySelectorAll(".rv").forEach(function (el, i) {
      el.style.transitionDelay = (Math.min(i % 6, 5) * 55) + "ms";
      io.observe(el);
    });
  }

  /* carousels: native scroll-snap does the swiping, JS only adds arrows,
     dots and the counter, so the images are all reachable without scripting */
  document.querySelectorAll("[data-car]").forEach(function (car) {
    var track = car.querySelector(".track");
    var imgs  = track.children, n = imgs.length;
    if (n < 2) return;
    var dots = car.querySelector(".dots");
    var prev = car.querySelector(".prev"), next = car.querySelector(".next");
    var count = document.createElement("span");
    count.className = "count"; car.appendChild(count);
    for (var i = 0; i < n; i++) {
      var b = document.createElement("button");
      b.type = "button";
      b.setAttribute("aria-label", "Screenshot " + (i + 1) + " of " + n);
      b.dataset.i = i;
      dots.appendChild(b);
    }
    /* `cur` is the intended slide, not the measured one: a smooth scroll is still
       in flight when an impatient second click arrives, and reading scrollLeft
       there would land on the slide we just left */
    var cur = 0;
    function paint() {
      for (var k = 0; k < n; k++) dots.children[k].classList.toggle("on", k === cur);
      prev.disabled = cur <= 0; next.disabled = cur >= n - 1;
      count.textContent = (cur + 1) + " / " + n;
    }
    function sync() {
      cur = Math.min(n - 1, Math.max(0, Math.round(track.scrollLeft / Math.max(1, track.clientWidth))));
      paint();
    }
    function go(i) {
      cur = Math.min(n - 1, Math.max(0, i));
      paint();
      track.scrollTo({ left: cur * track.clientWidth, behavior: reduce ? "auto" : "smooth" });
    }
    prev.addEventListener("click", function () { go(cur - 1); });
    next.addEventListener("click", function () { go(cur + 1); });
    dots.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (b) go(+b.dataset.i);
    });
    /* on the home page a screenshot opens its project, like the title does */
    var link = car.parentNode.querySelector(".plink");
    if (link) track.addEventListener("click", function () { link.click(); });
    else track.style.cursor = "auto";
    var t; track.addEventListener("scroll", function () {
      clearTimeout(t); t = setTimeout(sync, 70);
    }, { passive: true });
    addEventListener("resize", sync);
    sync();
  });

  /* scroll progress + nav highlight */
  var bar = document.getElementById("progress");
  var links = Array.prototype.slice.call(document.querySelectorAll(".nav a"));
  /* on a detail page the nav points back at index.html#…, which is not a selector */
  var targets = links.map(function (a) {
    var hr = a.getAttribute("href") || "";
    return hr.charAt(0) === "#" ? document.querySelector(hr) : null;
  });
  function onScroll() {
    var h = document.documentElement;
    var p = h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight);
    if (bar) bar.style.width = (p * 100).toFixed(2) + "%";
    var y = h.scrollTop + 140, active = -1;
    targets.forEach(function (t, i) { if (t && t.offsetTop <= y) active = i; });
    links.forEach(function (a, i) { a.classList.toggle("on", i === active); });
  }
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* counters */
  function runCounters(scope) {
    scope.querySelectorAll("[data-count]").forEach(function (el) {
      var to = parseInt(el.dataset.count, 10);
      var from = parseInt(el.dataset.from || "0", 10);
      if (reduce) { el.textContent = to.toLocaleString("en-US"); return; }
      var t0 = performance.now(), dur = 650;
      requestAnimationFrame(function step(now) {
        var p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(from + (to - from) * e).toLocaleString("en-US");
        if (p < 1) requestAnimationFrame(step);
      });
    });
  }
  var statsEl = document.querySelector(".stats");
  if (statsEl && "IntersectionObserver" in window) {
    var so = new IntersectionObserver(function (e) {
      if (e[0].isIntersecting) { runCounters(statsEl); so.disconnect(); }
    }, { threshold: .3 });
    so.observe(statsEl);
  } else if (statsEl) { runCounters(statsEl); }

  /* chart bars fill when seen */
  var barsEl = document.getElementById("bars");
  function fillBars() {
    barsEl.querySelectorAll(".fill").forEach(function (f, i) {
      setTimeout(function () { f.style.width = f.dataset.w + "%"; }, reduce ? 0 : i * 110);
    });
  }
  if (barsEl && "IntersectionObserver" in window) {
    var bo = new IntersectionObserver(function (e) {
      if (e[0].isIntersecting) { fillBars(); bo.disconnect(); }
    }, { threshold: .35 });
    bo.observe(barsEl);
  } else if (barsEl) { fillBars(); }

  /* role filter: each button has its own list, in its own order, so every view
     opens on a different project. Wide cards only appear in the full list. */
  var lens = document.querySelector(".lens"), works = document.querySelector(".works");
  if (lens && works) {
    var cards = {}, wide = {};
    works.querySelectorAll(".project").forEach(function (p) {
      cards[p.dataset.id] = p; wide[p.dataset.id] = p.classList.contains("feat");
    });
    lens.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b || b.getAttribute("aria-pressed") === "true") return;
      var show = b.dataset.show.split(" "), all = show.length === Object.keys(cards).length;
      lens.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      Object.keys(cards).forEach(function (id) { cards[id].hidden = show.indexOf(id) < 0; });
      show.forEach(function (id, i) {
        var p = cards[id];
        works.appendChild(p);
        p.classList.toggle("feat", all && wide[id]);
        p.querySelector(".idx").textContent = "0" + (i + 1);
        p.querySelectorAll(".rv").forEach(function (x) { x.classList.add("in"); });
        if (!reduce && p.animate) p.animate([{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "none" }],
          { duration: 380, delay: i * 60, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" });
      });
      dispatchEvent(new Event("resize"));
    });
  }

  /* The featured card draws its chart from the JSON the flight pipeline publishes. If that
     cannot be read, the screenshot already in the markup stays where it is. */
  var hours = document.getElementById("hours");
  if (hours && window.fetch) fetch("/clt-flight-delays/data/hour_of_day.json")
    .then(function (r) { if (!r.ok) throw 0; return r.json(); })
    .then(function (all) {
      /* hours with a handful of flights have no rate worth drawing */
      var d = all.filter(function (r) { return r.direction === "departure" && r.flights >= 2000; });
      if (d.length < 8) return;
      var late = function (r) { return 100 - r.on_time_rate_pct; };
      var name = function (h) { return (h % 12 || 12) + (h < 12 ? " AM" : " PM"); };
      var max = Math.max.apply(null, d.map(late));
      hours.classList.add("on");
      hours.innerHTML = '<div class="hc-t">Departures that land 15+ minutes late, by scheduled hour</div>' +
        '<div class="hc-s">Charlotte, since January 2024. Pick an hour.</div>' +
        '<div class="hc-read" aria-live="polite"><b></b><span></span></div>' +
        '<div class="hc-bars">' + d.map(function (r, i) {
          return '<button type="button" data-i="' + i + '" aria-label="' + name(r.hour) + ": " + late(r).toFixed(0) +
            '% late"><i style="height:' + (reduce ? late(r) / max * 100 : 0) + '%"></i></button>';
        }).join("") + '</div><div class="hc-x" aria-hidden="true">' + d.map(function (r) {
          return "<span>" + (r.hour % 3 ? "" : name(r.hour)) + "</span>";
        }).join("") + "</div>";
      var bars = hours.querySelectorAll(".hc-bars button"), out = hours.querySelector(".hc-read");
      function pick(i) {
        bars.forEach(function (b, k) { b.classList.toggle("on", k === i); });
        out.children[0].textContent = late(d[i]).toFixed(0) + "%";
        out.children[1].innerHTML = "late at " + name(d[i].hour) + "<br>" + d[i].flights.toLocaleString("en-US") + " flights";
      }
      ["pointerover", "focusin", "click"].forEach(function (ev) {
        hours.addEventListener(ev, function (e) { var b = e.target.closest("button"); if (b) pick(+b.dataset.i); });
      });
      pick(Math.max(0, d.findIndex(function (r) { return r.hour === 20; })));
      function grow() { bars.forEach(function (b, i) { b.firstChild.style.height = late(d[i]) / max * 100 + "%"; }); }
      if (!reduce && "IntersectionObserver" in window) {
        var ho = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { grow(); ho.disconnect(); } }, { threshold: .3 });
        ho.observe(hours);
      } else grow();
    }).catch(function () {});
})();
