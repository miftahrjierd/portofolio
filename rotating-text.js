(function (global) {
  "use strict";

  function splitChars(text) {
    if (typeof Intl !== "undefined" && Intl.Segmenter) {
      const seg = new Intl.Segmenter("en", { granularity: "grapheme" });
      return Array.from(seg.segment(text), function (s) {
        return s.segment;
      });
    }
    return Array.from(text);
  }

  function createRotatingText(root, initialOptions) {
    if (!root) return null;
    const opts = Object.assign(
      {
        texts: ["Fullstack Web", "Digital Platforms", "POS Systems", "Clean Interfaces"],
        highlight: true,
        highlightColor: "#ff6352",
        textColor: "#0a0a0b",
        rotationInterval: 2400,
        staggerDuration: 25,
        staggerFrom: "last",
        pauseOnHover: true,
      },
      initialOptions || {}
    );

    const texts = Array.isArray(opts.texts) && opts.texts.length ? opts.texts : [];
    if (!texts.length) return null;

    const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = reduceQuery.matches;
    let index = 0;
    let paused = false;
    let timer = null;

    root.classList.add("text-rotate");
    if (opts.highlight) {
      root.classList.add("text-rotate-highlight");
      root.style.backgroundColor = opts.highlightColor;
      root.style.color = opts.textColor;
    }

    const srEl = document.createElement("span");
    srEl.className = "text-rotate-sr-only";

    const contentEl = document.createElement("span");
    contentEl.className = "text-rotate-highlight-content";
    contentEl.setAttribute("aria-hidden", "true");

    while (root.firstChild) root.removeChild(root.firstChild);
    root.appendChild(srEl);
    root.appendChild(contentEl);

    function buildWordSpans(text, animateIn) {
      const wrap = document.createElement("span");
      wrap.className = "text-rotate";
      const words = text.split(" ");
      const charsList = [];

      words.forEach(function (word, wIdx) {
        const wordSpan = document.createElement("span");
        wordSpan.className = "text-rotate-word";
        const chars = splitChars(word);
        chars.forEach(function (ch) {
          const charSpan = document.createElement("span");
          charSpan.className = "text-rotate-element";
          charSpan.textContent = ch;
          wordSpan.appendChild(charSpan);
          charsList.push(charSpan);
        });
        if (wIdx !== words.length - 1) {
          const sp = document.createElement("span");
          sp.className = "text-rotate-space";
          sp.textContent = " ";
          wordSpan.appendChild(sp);
        }
        wrap.appendChild(wordSpan);
      });

      if (animateIn && !reduced) {
        const total = charsList.length;
        charsList.forEach(function (el, i) {
          const delay = opts.staggerFrom === "last" ? (total - 1 - i) * opts.staggerDuration : i * opts.staggerDuration;
          el.animate(
            [
              { transform: "translateY(110%)", opacity: 0 },
              { transform: "translateY(0%)", opacity: 1 },
            ],
            {
              duration: 420,
              delay: delay,
              easing: "cubic-bezier(0.22, 1, 0.36, 1)",
              fill: "both",
            }
          );
        });
      }

      return { wrap: wrap, chars: charsList };
    }

    function fitWidth() {
      if (!opts.highlight) return;
      const w = contentEl.scrollWidth;
      if (w > 0) {
        root.style.width = w + "px";
      }
    }

    let currentView = buildWordSpans(texts[0], false);
    contentEl.appendChild(currentView.wrap);
    srEl.textContent = texts[0];
    fitWidth();

    function swapTo(nextIdx) {
      const oldView = currentView;
      const nextText = texts[nextIdx];
      srEl.textContent = nextText;

      if (reduced) {
        contentEl.replaceChild(buildWordSpans(nextText, false).wrap, oldView.wrap);
        fitWidth();
        return;
      }

      const total = oldView.chars.length;
      const exitDuration = 220;
      oldView.chars.forEach(function (el, i) {
        const delay = opts.staggerFrom === "last" ? (total - 1 - i) * 16 : i * 16;
        el.animate(
          [
            { transform: "translateY(0%)", opacity: 1 },
            { transform: "translateY(-115%)", opacity: 0 },
          ],
          {
            duration: exitDuration,
            delay: delay,
            easing: "cubic-bezier(0.55, 0, 1, 0.45)",
            fill: "forwards",
          }
        );
      });

      const waitMs = exitDuration + Math.max(0, total - 1) * 16;
      window.setTimeout(function () {
        const nextView = buildWordSpans(nextText, true);
        if (oldView.wrap.parentNode === contentEl) {
          contentEl.replaceChild(nextView.wrap, oldView.wrap);
        } else {
          while (contentEl.firstChild) contentEl.removeChild(contentEl.firstChild);
          contentEl.appendChild(nextView.wrap);
        }
        currentView = nextView;
        fitWidth();
      }, waitMs);
    }

    function schedule() {
      window.clearTimeout(timer);
      if (paused || reduced) return;
      timer = window.setTimeout(function () {
        index = (index + 1) % texts.length;
        swapTo(index);
        schedule();
      }, opts.rotationInterval);
    }

    if (opts.pauseOnHover) {
      root.addEventListener("mouseenter", function () {
        paused = true;
        window.clearTimeout(timer);
      });
      root.addEventListener("mouseleave", function () {
        paused = false;
        schedule();
      });
    }

    if (typeof reduceQuery.addEventListener === "function") {
      reduceQuery.addEventListener("change", function (event) {
        reduced = event.matches;
        if (reduced) window.clearTimeout(timer);
        else schedule();
      });
    }

    schedule();

    return {
      destroy: function () {
        window.clearTimeout(timer);
      },
    };
  }

  global.createRotatingText = createRotatingText;
})(window);
