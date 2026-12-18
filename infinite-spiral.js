(function (global) {
  "use strict";

  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }

  function modulo(value, divisor) {
    return ((value % divisor) + divisor) % divisor;
  }

  function smoothstep(min, max, value) {
    const x = clamp((value - min) / (max - min || 1), 0, 1);
    return x * x * (3 - 2 * x);
  }

  function createInfiniteSpiral(root, initialOptions) {
    if (!root) return null;
    const opts = Object.assign(
      {
        items: [],
        speed: 0.55,
        direction: "up",
        animationMode: "all",
        radius: 170,
        cardWidth: 112,
        cardHeight: 112,
        verticalSpacing: 64,
        perspective: 1000,
        cardsPerTurn: 7,
        rotation: 0,
        cardTilt: 0,
        cardRadius: 12,
        centerScale: 1.22,
        edgeFade: 0.3,
        edgeBlur: 5,
        pauseOnHover: true,
        imageFit: "cover",
        grayscale: 0,
      },
      initialOptions || {}
    );

    const items = Array.isArray(opts.items) ? opts.items : [];
    if (!items.length) return null;

    const dragEnabled = opts.animationMode === "drag" || opts.animationMode === "all";
    const scrollEnabled = opts.animationMode === "scroll" || opts.animationMode === "all";
    const autoEnabled = opts.animationMode === "auto" || opts.animationMode === "all";

    root.classList.add("infinite-spiral");
    root.style.perspective = opts.perspective + "px";
    root.style.setProperty("--infinite-spiral-card-width", opts.cardWidth + "px");
    root.style.setProperty("--infinite-spiral-card-height", opts.cardHeight + "px");
    root.style.setProperty("--infinite-spiral-card-radius", opts.cardRadius + "px");
    root.style.cursor = dragEnabled ? "grab" : "default";
    root.style.touchAction = dragEnabled ? "pan-x" : "auto";
    root.style.userSelect = dragEnabled ? "none" : "auto";

    while (root.firstChild) root.removeChild(root.firstChild);

    const stage = document.createElement("div");
    stage.className = "infinite-spiral__stage";
    stage.setAttribute("role", "list");
    stage.setAttribute("aria-label", "Infinite spiral project gallery");
    root.appendChild(stage);

    const cardEls = items.map(function (item, index) {
      const card = document.createElement(item.href ? "a" : "div");
      card.className = "infinite-spiral__item";
      card.style.width = opts.cardWidth + "px";
      card.style.height = opts.cardHeight + "px";
      card.style.borderRadius = opts.cardRadius + "px";
      card.setAttribute("role", "listitem");
      card.setAttribute("aria-label", item.label || item.alt || "Project " + (index + 1));

      if (item.href) {
        card.href = item.href;
        card.target = item.target || "_blank";
        card.rel = "noopener noreferrer";
      }

      const img = document.createElement("img");
      img.className = "infinite-spiral__image";
      img.src = item.src;
      img.alt = item.alt || item.label || "";
      img.loading = index < 6 ? "eager" : "lazy";
      img.decoding = "async";
      img.draggable = false;
      img.style.width = opts.cardWidth + "px";
      img.style.height = opts.cardHeight + "px";
      img.style.maxWidth = "none";
      img.style.maxHeight = "none";
      img.style.objectFit = item.fit || opts.imageFit;
      if (item.fit === "contain") {
        img.style.padding = "10px";
      }
      if (opts.grayscale > 0) {
        img.style.filter = "grayscale(" + clamp(opts.grayscale, 0, 1) + ")";
      }

      card.appendChild(img);
      stage.appendChild(card);
      return card;
    });

    let progress = 0;
    let targetProgress = 0;
    let autoSpeed = 0;
    let hovered = false;
    let visible = true;
    let dragging = false;
    let lastPointerY = 0;
    let dragMoved = false;
    let separation = 0;
    let targetSeparation = 0;
    let bounds = root.getBoundingClientRect();
    let previousTime = performance.now();
    let lastScrollY = window.scrollY;
    let frameId = 0;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const scrollSpeedMultiplier = Math.max(opts.speed, 0) / 0.55;

    const resizeObserver = new ResizeObserver(function () {
      bounds = root.getBoundingClientRect();
    });
    resizeObserver.observe(root);

    const intersectionObserver = new IntersectionObserver(
      function (entries) {
        visible = entries.some(function (e) {
          return e.isIntersecting;
        });
      },
      { threshold: 0.02 }
    );
    intersectionObserver.observe(root);

    function handleScroll() {
      const nextScrollY = window.scrollY;
      const scrollDelta = nextScrollY - lastScrollY;
      lastScrollY = nextScrollY;
      if (!scrollEnabled || !visible || scrollDelta === 0) return;
      targetProgress += clamp(
        (scrollDelta * scrollSpeedMultiplier) / Math.max(opts.verticalSpacing * 2, 1),
        -1.5,
        1.5
      );
    }

    window.addEventListener("scroll", handleScroll, { passive: true });

    root.addEventListener("mouseenter", function () {
      hovered = true;
    });

    root.addEventListener("mouseleave", function () {
      hovered = false;
    });

    root.addEventListener("pointerdown", function (event) {
      if (!dragEnabled || event.button !== 0) return;
      dragging = true;
      dragMoved = false;
      lastPointerY = event.clientY;
      targetProgress = progress;
      try {
        root.setPointerCapture(event.pointerId);
      } catch (_) {
        // Ignore pointer capture errors
      }
      root.style.cursor = "grabbing";
    });

    root.addEventListener("pointermove", function (event) {
      if (!dragging) return;
      const deltaY = event.clientY - lastPointerY;
      lastPointerY = event.clientY;
      if (Math.abs(deltaY) > 0.5) dragMoved = true;
      targetProgress -= deltaY / Math.max(opts.verticalSpacing, 1);
    });

    function stopDragging(event) {
      if (!dragging) return;
      dragging = false;
      try {
        if (root.hasPointerCapture(event.pointerId)) {
          root.releasePointerCapture(event.pointerId);
        }
      } catch (_) {
        // Ignore release errors
      }
      root.style.cursor = dragEnabled ? "grab" : "default";
    }

    root.addEventListener("pointerup", stopDragging);
    root.addEventListener("pointercancel", stopDragging);

    root.addEventListener(
      "click",
      function (event) {
        if (!dragMoved) return;
        event.preventDefault();
        event.stopPropagation();
        dragMoved = false;
      },
      true
    );

    function render(time) {
      const delta = Math.min((time - previousTime) / 1000, 0.05);
      previousTime = time;

      const motionPaused = dragging || (opts.pauseOnHover && hovered);
      const directionMultiplier = opts.direction === "down" ? -1 : 1;
      const desiredAutoSpeed =
        autoEnabled && visible && !reducedMotion.matches && !motionPaused
          ? opts.speed * directionMultiplier
          : 0;
      const speedBlend = 1 - Math.exp(-delta * 7);
      autoSpeed += (desiredAutoSpeed - autoSpeed) * speedBlend;
      targetProgress += autoSpeed * delta;

      const followBlend = 1 - Math.exp(-delta * (dragging ? 22 : 11));
      progress += (targetProgress - progress) * followBlend;

      const sepBlend = 1 - Math.exp(-delta * 6.5);
      separation += (targetSeparation - separation) * sepBlend;

      const count = items.length;
      const half = count / 2;
      const width = Math.max(bounds.width, 1);
      const height = Math.max(bounds.height, 1);
      const fit = Math.min(1, width / (opts.cardWidth * 2.8), height / (opts.cardHeight * 2.35));
      const baseRadius = Math.min(opts.radius, Math.max(96, width * 0.42)) * fit;
      const responsiveRadius = baseRadius * (1 + separation * 0.78);
      const fadeStart = clamp(1 - opts.edgeFade, 0, 0.98);
      const turnSize = Math.max(opts.cardsPerTurn, 1);

      cardEls.forEach(function (card, index) {
        let offset = index - progress;
        offset = modulo(offset + half, count) - half;

        const edge = Math.min(Math.abs(offset) / Math.max(half, 1), 1);
        const opacity = (1 - smoothstep(fadeStart, 1, edge)) * (1 - separation * 0.68);
        const focus = 1 - Math.min(Math.abs(offset) / Math.max(turnSize * 0.65, 1), 1);
        const scale = (1 + (opts.centerScale - 1) * focus) * fit * (1 - separation * 0.12);
        const angle = offset * (360 / turnSize) + opts.rotation;
        const angleRadians = (angle * Math.PI) / 180;
        const x = Math.sin(angleRadians) * responsiveRadius;
        const z = Math.cos(angleRadians) * responsiveRadius;
        const depthScale = clamp(opts.perspective / Math.max(opts.perspective - z, 1), 0.72, 1.45);
        const visualScale = scale * depthScale;
        const depth = (z / Math.max(responsiveRadius, 1) + 1) / 2;
        const blur = opts.edgeBlur * smoothstep(0.35, 1, edge) + separation * 4.5;

        card.style.transform =
          "translate(-50%, -50%) translate3d(" +
          x +
          "px, " +
          offset * opts.verticalSpacing * fit +
          "px, 0) rotateZ(" +
          opts.cardTilt +
          "deg) scale(" +
          visualScale +
          ")";
        card.style.opacity = opacity.toFixed(3);
        card.style.filter = blur > 0.01 ? "blur(" + blur.toFixed(2) + "px)" : "none";
        card.style.zIndex = String(Math.round(depth * 100000) + index);
        card.style.pointerEvents = opacity > 0.25 && separation < 0.5 ? "auto" : "none";
      });

      frameId = requestAnimationFrame(render);
    }

    frameId = requestAnimationFrame(render);

    return {
      setSeparation: function (value) {
        targetSeparation = clamp(Number(value) || 0, 0, 1);
      },
      destroy: function () {
        cancelAnimationFrame(frameId);
        resizeObserver.disconnect();
        intersectionObserver.disconnect();
        window.removeEventListener("scroll", handleScroll);
      },
    };
  }

  global.createInfiniteSpiral = createInfiniteSpiral;
})(window);
