(function (global) {
  "use strict";

  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }

  function smoothstep(edge0, edge1, x) {
    const t = clamp((x - edge0) / (edge1 - edge0 || 1e-6), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function createScrollExpand(root, initialOptions) {
    if (!root) return null;
    const track = root.querySelector(".scroll-expand__track");
    const stage = root.querySelector(".scroll-expand__stage");
    const frame = root.querySelector(".scroll-expand__frame");
    const inner = root.querySelector(".scroll-expand__inner");
    const hint = root.querySelector(".scroll-expand__hint");

    if (!track || !stage || !frame) return null;

    const opts = Object.assign(
      {
        startWidth: 82,
        startHeight: 78,
        startRadius: 28,
        endRadius: 0,
        mediaZoom: 1.07,
        scrollDistance: 0.85,
        holdDistance: 0.18,
        smoothing: 0.1,
        useWindowScroll: true,
        enabled: true,
      },
      initialOptions || {}
    );

    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduceMotion = reducedQuery.matches;
    let raf = 0;
    let current = 0;
    let target = 0;
    let stageH = 0;
    let running = false;

    function getResponsiveStartWidth() {
      if (window.innerWidth < 640) return 92;
      if (window.innerWidth < 1024) return 88;
      return opts.startWidth;
    }

    function applyProgress(p) {
      const e = smoothstep(0, 1, p);
      const startW = getResponsiveStartWidth();
      const startH = window.innerWidth < 640 ? 86 : opts.startHeight;
      const w = startW + (100 - startW) * e;
      const h = startH + (100 - startH) * e;
      const ix = Math.max(0, (100 - w) / 2);
      const iy = Math.max(0, (100 - h) / 2);
      const r = opts.startRadius + (opts.endRadius - opts.startRadius) * e;

      frame.style.clipPath = "inset(" + iy.toFixed(2) + "% " + ix.toFixed(2) + "% " + iy.toFixed(2) + "% " + ix.toFixed(2) + "% round " + r.toFixed(1) + "px)";

      if (inner) {
        const z = opts.mediaZoom + (1 - opts.mediaZoom) * e;
        inner.style.transform = "scale(" + z.toFixed(4) + ")";
      }

      if (hint) {
        const gone = smoothstep(0, 0.25, p);
        hint.style.opacity = String(1 - gone);
        hint.style.transform = "translate3d(0, " + (10 * gone).toFixed(1) + "px, 0)";
      }
    }

    function measure() {
      stageH = opts.useWindowScroll ? window.innerHeight : root.clientHeight;
      if (stageH <= 0) return;
      stage.style.height = stageH + "px";
      track.style.height =
        Math.round(stageH * (1 + Math.max(0, opts.scrollDistance) + Math.max(0, opts.holdDistance))) + "px";
    }

    function readProgress() {
      if (!opts.enabled || reduceMotion) return 1;
      const span = stageH * Math.max(0.01, opts.scrollDistance);
      if (opts.useWindowScroll) {
        const top = track.getBoundingClientRect().top;
        return clamp(-top / span, 0, 1);
      }
      return clamp(root.scrollTop / span, 0, 1);
    }

    function tick() {
      const k = opts.smoothing <= 0 ? 1 : 1 - Math.exp(-1 / (60 * opts.smoothing));
      current += (target - current) * k;
      if (Math.abs(target - current) < 0.0004) {
        current = target;
        running = false;
      }
      applyProgress(current);
      raf = running ? requestAnimationFrame(tick) : 0;
    }

    function onScroll() {
      target = readProgress();
      if (opts.smoothing <= 0 || reduceMotion) {
        current = target;
        applyProgress(current);
        return;
      }
      if (!running) {
        running = true;
        if (!raf) raf = requestAnimationFrame(tick);
      }
    }

    function onResize() {
      measure();
      target = readProgress();
      current = target;
      applyProgress(current);
    }

    measure();
    target = readProgress();
    current = target;
    applyProgress(current);

    const scroller = opts.useWindowScroll ? window : root;
    scroller.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    const ro = new ResizeObserver(onResize);
    ro.observe(root);

    if (typeof reducedQuery.addEventListener === "function") {
      reducedQuery.addEventListener("change", function (event) {
        reduceMotion = event.matches;
        onResize();
      });
    }

    return {
      destroy: function () {
        if (raf) cancelAnimationFrame(raf);
        scroller.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onResize);
        ro.disconnect();
      },
    };
  }

  global.createScrollExpand = createScrollExpand;
})(window);
