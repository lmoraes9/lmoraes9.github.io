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
      var t0 = performance.now(), dur = 1400;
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

  /* hero background: a quiet bar-grid, the way a query result looks before
     anyone formats it */
  var cv = document.getElementById("grid-bg");
  if (cv && cv.getContext) {
    var ctx = cv.getContext("2d"), W = 0, H = 0, tick = 0, seeds = [];
    function size() {
      var r = cv.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      cv.width = Math.max(1, W * d); cv.height = Math.max(1, H * d);
      ctx.setTransform(d, 0, 0, d, 0, 0);
      var n = Math.max(18, Math.round(W / 26));
      seeds = []; for (var i = 0; i < n; i++) seeds.push(Math.random());
    }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      ctx.strokeStyle = "rgba(242,240,236,.045)"; ctx.lineWidth = 1;
      for (var x = 0; x < W; x += 48) { ctx.beginPath(); ctx.moveTo(x + .5, 0); ctx.lineTo(x + .5, H); ctx.stroke(); }
      for (var y = 0; y < H; y += 48) { ctx.beginPath(); ctx.moveTo(0, y + .5); ctx.lineTo(W, y + .5); ctx.stroke(); }
      var bw = W / seeds.length;
      for (var i = 0; i < seeds.length; i++) {
        var v = seeds[i] * .5 + .14 * Math.sin(tick / 55 + i / 3.1) + .16;
        var h = Math.max(3, v * H * .5);
        ctx.fillStyle = (i % 9 === 4) ? "rgba(228,50,43,.16)" : "rgba(242,240,236,.05)";
        ctx.fillRect(i * bw + 2, H - h, Math.max(2, bw - 4), h);
      }
      tick++;
    }
    size(); draw();
    addEventListener("resize", function () { size(); draw(); });
    if (!reduce) {
      /* 24fps is plenty for a background texture, and pausing it off-screen or in a
         hidden tab keeps the page from burning a core for decoration */
      var visible = true, last = 0, frame = 1000 / 24;
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(cv);
      }
      (function loop(now) {
        if (visible && !document.hidden && now - last >= frame) { last = now; draw(); }
        requestAnimationFrame(loop);
      })(0);
    }
  }
})();
