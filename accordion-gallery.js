(function (global) {
  "use strict";

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function createAccordionGallery(root, initialOptions) {
    if (!root) return null;
    const opts = Object.assign(
      {
        items: [],
        defaultIndex: 0,
        accentColor: "#ff6352",
        overlayColor: "#0a0a0b",
        textColor: "#f4f3ef",
        height: 480,
        gap: 10,
        radius: 14,
        expandRatio: 0.54,
        orientation: "horizontal",
        duration: 0.58,
        parallax: 0.5,
        tilt: 8,
        stagger: 0.06,
        trigger: "hover",
        showLabels: true,
        grayscale: true,
        onChange: null,
      },
      initialOptions || {}
    );

    const items = Array.isArray(opts.items) ? opts.items : [];
    const count = items.length;
    if (!count) return null;

    const vertical = opts.orientation === "vertical";
    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = reducedQuery.matches;
    let active = clamp(opts.defaultIndex, 0, count - 1);
    let mediaSize = 360;

    root.classList.add("accordion-gallery");
    if (vertical) root.classList.add("accordion-gallery--vertical");
    root.setAttribute("role", "list");
    root.setAttribute("aria-label", "GitHub project gallery");
    root.style.setProperty("--ag-accent", opts.accentColor);
    root.style.setProperty("--ag-overlay", opts.overlayColor);
    root.style.setProperty("--ag-text", opts.textColor);
    root.style.setProperty("--ag-gap", opts.gap + "px");
    root.style.setProperty("--ag-radius", opts.radius + "px");
    root.style.setProperty("--ag-dur", (reduced ? 0 : opts.duration) + "s");
    root.style.setProperty("--ag-stagger", (reduced ? 0 : opts.stagger) + "s");
    root.style.height = (vertical ? Math.round(opts.height * 1.6) : opts.height) + "px";

    while (root.firstChild) root.removeChild(root.firstChild);

    const panels = [];
    const medias = [];

    items.forEach(function (item, index) {
      const panel = document.createElement(item.link ? "a" : "div");
      panel.className = "ag-panel";
      panel.style.borderRadius = opts.radius + "px";
      panel.setAttribute("role", "listitem");
      panel.setAttribute("tabindex", "0");
      panel.setAttribute("aria-label", item.label || "Proyek " + (index + 1));

      if (item.link) {
        panel.href = item.link;
        panel.target = "_blank";
        panel.rel = "noopener noreferrer";
      }

      const frame = document.createElement("span");
      frame.className = "ag-panel__frame";

      const media = document.createElement("span");
      media.className = "ag-panel__media";

      const img = document.createElement("img");
      img.src = item.image;
      img.alt = item.alt || item.label || "";
      img.draggable = false;
      img.decoding = "async";
      img.loading = "lazy";
      if (item.width) img.width = item.width;
      if (item.height) img.height = item.height;
      if (item.fit === "contain") {
        img.style.objectFit = "contain";
        img.style.padding = "32px";
      }
      media.appendChild(img);

      const overlay = document.createElement("span");
      overlay.className = "ag-panel__overlay";
      overlay.setAttribute("aria-hidden", "true");

      frame.appendChild(media);
      frame.appendChild(overlay);
      panel.appendChild(frame);

      if (opts.showLabels) {
        const labelWrap = document.createElement("span");
        labelWrap.className = "ag-panel__label";
        labelWrap.setAttribute("aria-hidden", "true");

        const bar = document.createElement("span");
        bar.className = "ag-panel__bar";

        const textWrap = document.createElement("span");
        textWrap.className = "ag-panel__text-wrap";

        const text = document.createElement("span");
        text.className = "ag-panel__text";
        text.textContent = item.label || "";

        textWrap.appendChild(text);

        if (item.meta) {
          const meta = document.createElement("span");
          meta.className = "ag-panel__meta";
          meta.textContent = item.meta;
          textWrap.appendChild(meta);
        }

        labelWrap.appendChild(bar);
        labelWrap.appendChild(textWrap);
        panel.appendChild(labelWrap);
      }

      panel.addEventListener("mouseenter", function () {
        if (opts.trigger === "hover") {
          setActive(index);
        }
      });

      panel.addEventListener("focus", function () {
        setActive(index);
      });

      panel.addEventListener("click", function (event) {
        if (index !== active) {
          event.preventDefault();
          setActive(index);
        }
      });

      panel.addEventListener("keydown", function (event) {
        if (event.key === "ArrowRight" || event.key === "ArrowDown") {
          event.preventDefault();
          const next = (index + 1) % count;
          setActive(next);
          panels[next].focus();
        } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
          event.preventDefault();
          const prev = (index - 1 + count) % count;
          setActive(prev);
          panels[prev].focus();
        }
      });

      root.appendChild(panel);
      panels.push(panel);
      medias.push(media);
    });

    function applyLayout() {
      const r = clamp(opts.expandRatio, 0.2, 0.9);
      const grow = count > 1 ? (r * (count - 1)) / (1 - r) : 1;

      panels.forEach(function (panel, i) {
        const isActive = i === active;
        panel.classList.toggle("ag-panel--active", isActive);
        if (isActive) panel.setAttribute("aria-current", "true");
        else panel.removeAttribute("aria-current");

        panel.style.flexGrow = String(isActive ? grow : 1);

        const rot = isActive ? 0 : i < active ? opts.tilt : -opts.tilt;
        panel.style.transform = vertical ? "rotateX(" + -rot + "deg)" : "rotateY(" + rot + "deg)";

        const media = medias[i];
        if (media) {
          const drift = clamp(active - i, -1.5, 1.5);
          const shift = drift * opts.parallax * mediaSize * 0.06;
          const gray = opts.grayscale ? (isActive ? 0 : 1) : 0;
          const dim = isActive ? 0 : 0.42;
          media.style.transform = vertical
            ? "translate3d(-50%, calc(-50% + " + (isActive ? 0 : shift) + "px), 0)"
            : "translate3d(calc(-50% + " + (isActive ? 0 : shift) + "px), -50%, 0)";
          media.style.setProperty("--ag-gray", String(gray));
          media.style.setProperty("--ag-dim", String(dim));
        }
      });
    }

    function setActive(index) {
      const next = clamp(index, 0, count - 1);
      if (next === active) return;
      active = next;
      applyLayout();
      if (typeof opts.onChange === "function") {
        opts.onChange(active, items[active]);
      }
    }

    function measure() {
      const rect = root.getBoundingClientRect();
      const total = vertical ? rect.height : rect.width;
      const usable = Math.max(total - opts.gap * (count - 1), 120);
      mediaSize = Math.max(180, usable * clamp(opts.expandRatio, 0.2, 0.9) * 1.22);
      root.style.setProperty("--ag-media-size", mediaSize + "px");
      applyLayout();
    }

    const ro = new ResizeObserver(measure);
    ro.observe(root);

    if (typeof reducedQuery.addEventListener === "function") {
      reducedQuery.addEventListener("change", function (event) {
        reduced = event.matches;
        root.style.setProperty("--ag-dur", (reduced ? 0 : opts.duration) + "s");
        root.style.setProperty("--ag-stagger", (reduced ? 0 : opts.stagger) + "s");
      });
    }

    measure();
    if (typeof opts.onChange === "function") {
      opts.onChange(active, items[active]);
    }

    return {
      setActive: setActive,
      getActive: function () {
        return active;
      },
      destroy: function () {
        ro.disconnect();
      },
    };
  }

  global.createAccordionGallery = createAccordionGallery;
})(window);
