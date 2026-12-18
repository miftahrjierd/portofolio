(function (global) {
  "use strict";

  function createOptionWheel(root, initialOptions) {
    if (!root) return null;
    const opts = Object.assign(
      {
        items: ["Home", "About", "Projects", "Contact"],
        defaultSelected: 0,
        onChange: null,
        textColor: "#8a8780",
        activeColor: "#f4f3ef",
        side: "right",
        fontSize: 1.05,
        spacing: 1.85,
        curve: 0.9,
        tilt: 11,
        blur: 1.1,
        fade: 0.32,
        minOpacity: 0.14,
        smoothing: 180,
        inset: 22,
        loop: false,
        draggable: true,
      },
      initialOptions || {}
    );

    const items = Array.isArray(opts.items) ? opts.items : [];
    const count = items.length;
    if (!count) return null;

    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = reducedQuery.matches;

    let pos = opts.defaultSelected;
    let target = opts.defaultSelected;
    let selectedIndex = opts.defaultSelected;
    let raf = null;
    let last = 0;
    let wheelTimer = null;
    let drag = null;
    let dragMoved = false;

    const remPx = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    const rowH = Math.max(opts.fontSize * opts.spacing * remPx, 1);

    root.classList.add("option-wheel");
    if (opts.side === "right") root.classList.add("option-wheel--right");
    root.setAttribute("role", "listbox");
    root.setAttribute("tabindex", "0");
    root.setAttribute("aria-label", "Section scroll navigation");
    root.style.setProperty("--ow-text-color", opts.textColor);
    root.style.setProperty("--ow-active-color", opts.activeColor);
    root.style.setProperty("--ow-font-size", opts.fontSize + "rem");
    root.style.setProperty("--ow-inset", opts.inset + "px");

    while (root.firstChild) root.removeChild(root.firstChild);

    const itemEls = items.map(function (label, index) {
      const el = document.createElement("div");
      el.className = "option-wheel__item" + (index === selectedIndex ? " option-wheel__item--selected" : "");
      el.setAttribute("role", "option");
      el.setAttribute("aria-selected", String(index === selectedIndex));
      el.textContent = label;
      el.addEventListener("click", function () {
        if (dragMoved) return;
        const cur = target;
        let d = index - (((cur % count) + count) % count);
        if (opts.loop && count > 1) {
          if (d > count / 2) d -= count;
          else if (d < -count / 2) d += count;
        }
        applyTarget(cur + d, true, true);
      });
      root.appendChild(el);
      return el;
    });

    function layoutAt(currentPos) {
      const mirror = opts.side === "right" ? -1 : 1;
      const tiltRad = (opts.tilt * Math.PI) / 180;
      const R = tiltRad > 0.0005 ? rowH / tiltRad : 0;

      for (let i = 0; i < count; i += 1) {
        const el = itemEls[i];
        let d = i - currentPos;
        if (opts.loop && count > 1) {
          d = ((d % count) + count) % count;
          if (d > count / 2) d -= count;
        }
        const dist = Math.abs(d);
        let x = 0;
        let y = d * rowH;
        let rot = 0;
        if (R > 0) {
          const ang = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, d * tiltRad));
          y = R * Math.sin(ang);
          x = -mirror * R * (1 - Math.cos(ang)) * opts.curve;
          rot = (mirror * ang * 180) / Math.PI;
        }
        el.style.transform =
          "translate(" + x.toFixed(2) + "px, calc(" + y.toFixed(2) + "px - 50%)) rotate(" + rot.toFixed(3) + "deg)";
        el.style.opacity = String(Math.max(opts.minOpacity, 1 - dist * opts.fade));
        el.style.filter = opts.blur > 0 ? "blur(" + (dist * opts.blur).toFixed(2) + "px)" : "none";
        el.style.setProperty("--ow-p", Math.max(0, 1 - Math.min(dist, 1)).toFixed(4));
      }
    }

    function runFrame(now) {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const tau = Math.max(opts.smoothing, 1) / 1000;
      const k = reduced ? 1 : 1 - Math.exp(-dt / tau);
      let next = pos + (target - pos) * k;
      const settled = Math.abs(target - next) < 0.001;
      if (settled) next = target;
      pos = next;
      layoutAt(pos);
      raf = settled ? null : requestAnimationFrame(runFrame);
    }

    function startLoop() {
      if (raf != null) cancelAnimationFrame(raf);
      last = performance.now();
      raf = requestAnimationFrame(runFrame);
    }

    function updateSelectionClasses(idx) {
      itemEls.forEach(function (el, i) {
        const active = i === idx;
        el.classList.toggle("option-wheel__item--selected", active);
        el.setAttribute("aria-selected", String(active));
      });
    }

    function applyTarget(value, snap, notify) {
      let v = value;
      if (!opts.loop) v = Math.min(Math.max(v, 0), Math.max(count - 1, 0));
      if (snap) v = Math.round(v);
      target = v;
      const idx = ((Math.round(v) % count) + count) % count;
      if (idx !== selectedIndex) {
        selectedIndex = idx;
        updateSelectionClasses(idx);
        if (notify && typeof opts.onChange === "function") {
          opts.onChange(idx, items[idx]);
        }
      } else if (notify && snap && typeof opts.onChange === "function") {
        opts.onChange(idx, items[idx]);
      }
      startLoop();
    }

    root.addEventListener(
      "wheel",
      function (event) {
        event.preventDefault();
        const delta = event.deltaMode === 1 ? event.deltaY * 24 : event.deltaY;
        const step = Math.max(-1, Math.min(1, delta / rowH));
        applyTarget(target + step, false, true);
        if (wheelTimer) clearTimeout(wheelTimer);
        wheelTimer = setTimeout(function () {
          applyTarget(target, true, true);
        }, 140);
      },
      { passive: false }
    );

    root.addEventListener("pointerdown", function (event) {
      if (!opts.draggable) return;
      drag = { y: event.clientY, start: target, id: event.pointerId };
      dragMoved = false;
      root.classList.add("option-wheel--dragging");
    });

    root.addEventListener("pointermove", function (event) {
      if (!drag) return;
      const dy = event.clientY - drag.y;
      if (!dragMoved && Math.abs(dy) > 4) {
        dragMoved = true;
        try {
          root.setPointerCapture(drag.id);
        } catch (_) {
          // Ignore pointer capture errors
        }
      }
      if (dragMoved) applyTarget(drag.start - dy / rowH, false, true);
    });

    function onPointerEnd() {
      if (!drag) return;
      drag = null;
      root.classList.remove("option-wheel--dragging");
      if (dragMoved) applyTarget(target, true, true);
    }

    root.addEventListener("pointerup", onPointerEnd);
    root.addEventListener("pointercancel", onPointerEnd);

    root.addEventListener("keydown", function (event) {
      let delta = null;
      if (event.key === "ArrowUp" || event.key === "ArrowLeft") delta = -1;
      else if (event.key === "ArrowDown" || event.key === "ArrowRight") delta = 1;
      if (delta === null) return;
      event.preventDefault();
      applyTarget(Math.round(target) + delta, true, true);
    });

    if (typeof reducedQuery.addEventListener === "function") {
      reducedQuery.addEventListener("change", function (event) {
        reduced = event.matches;
      });
    }

    layoutAt(pos);

    return {
      setSelected: function (index) {
        const clamped = Math.min(Math.max(index, 0), count - 1);
        if (drag) return;
        applyTarget(clamped, true, false);
      },
      destroy: function () {
        if (raf != null) cancelAnimationFrame(raf);
        if (wheelTimer) clearTimeout(wheelTimer);
      },
    };
  }

  global.createOptionWheel = createOptionWheel;
})(window);
