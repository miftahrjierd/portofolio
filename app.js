(function () {
  "use strict";

  const root = document.documentElement;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  root.classList.add("js-ready");

  /* 1. FluxLines WebGL Backdrop in Hero */
  const fluxContainer = document.getElementById("hero-flux");
  if (fluxContainer && typeof window.createFluxLines === "function") {
    window.createFluxLines(fluxContainer, {
      colors: ["#f4f3ef", "#d6d3cb", "#ff6352"],
      lightMode: false,
      opacity: 0.42,
      glow: 1.75,
      rimWidth: 0.2,
      lineWidth: 1,
      speed: 0.45,
      scale: 1.6,
      turbulence: 1,
      fluidity: 0.1,
      flowDirection: "down",
      mouseInteraction: true,
      clickSwirl: true,
      transparent: true,
      paused: prefersReducedMotion.matches,
    });
  }

  /* 1b. SpecularButton WebGL Edge Light */
  if (typeof window.createSpecularButton === "function") {
    document.querySelectorAll("[data-specular]").forEach(function (el) {
      window.createSpecularButton(el, {
        radius: 18,
        tint: "#ffffff",
        tintOpacity: 0.05,
        blur: 6,
        textColor: "#f4f3ef",
        lineColor: "#ffffff",
        baseColor: "#525252",
        intensity: 1,
        idleIntensity: 0.38,
        shineSize: 10,
        shineFade: 34,
        thickness: 1.2,
        glow: 1,
        followMouse: true,
        proximity: 250,
      });
    });
  }

  const heroStartBtn = document.getElementById("hero-start-btn");
  if (heroStartBtn) {
    heroStartBtn.addEventListener("click", function () {
      const target = document.getElementById("tentang");
      if (target) {
        target.scrollIntoView({
          behavior: prefersReducedMotion.matches ? "auto" : "smooth",
        });
      }
    });
  }

  /* 1c. RotatingText in Hero */
  const rotatingTextEl = document.getElementById("hero-rotating-text");
  if (rotatingTextEl && typeof window.createRotatingText === "function") {
    window.createRotatingText(rotatingTextEl, {
      texts: ["Fullstack Web", "Digital Platforms", "POS Systems", "Clean Interfaces"],
      highlight: true,
      highlightColor: "#ff6352",
      textColor: "#0a0a0b",
      staggerFrom: "last",
      staggerDuration: 24,
      rotationInterval: 2400,
      pauseOnHover: true,
    });
  }

  /* 1d. Opening Button Gate -> Expand Portfolio */
  const introGate = document.getElementById("intro-gate");
  const enterBtn = document.getElementById("enter-portfolio-btn");
  const siteReveal = document.getElementById("site-reveal");

  if (introGate && enterBtn && siteReveal) {
    document.body.classList.add("is-locked");

    function openPortfolio() {
      introGate.classList.add("is-exiting");
      document.body.classList.remove("is-locked");
      siteReveal.classList.add("is-expanded");

      window.setTimeout(function () {
        introGate.hidden = true;
        window.dispatchEvent(new Event("resize"));
      }, 460);

      window.setTimeout(function () {
        siteReveal.classList.add("is-settled");
        window.dispatchEvent(new Event("resize"));
      }, 980);
    }

    enterBtn.addEventListener("click", openPortfolio, { once: true });
  }

  /* 2. Mobile Navigation Menu */
  const menuToggle = document.getElementById("menu-toggle");
  const menuLabel = document.getElementById("menu-label");
  const primaryNav = document.getElementById("primary-nav");

  function closeMenu(returnFocus) {
    if (!menuToggle || !primaryNav) return;
    primaryNav.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation menu");
    if (menuLabel) menuLabel.textContent = "Menu";
    if (returnFocus) menuToggle.focus();
  }

  if (menuToggle && primaryNav) {
    menuToggle.addEventListener("click", function () {
      const willOpen = !primaryNav.classList.contains("is-open");
      primaryNav.classList.toggle("is-open", willOpen);
      menuToggle.setAttribute("aria-expanded", String(willOpen));
      menuToggle.setAttribute("aria-label", willOpen ? "Close navigation menu" : "Open navigation menu");
      if (menuLabel) menuLabel.textContent = willOpen ? "Close" : "Menu";
    });

    primaryNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        closeMenu(false);
      });
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && primaryNav.classList.contains("is-open")) {
        closeMenu(true);
      }
    });

    document.addEventListener("click", function (event) {
      if (
        primaryNav.classList.contains("is-open") &&
        !primaryNav.contains(event.target) &&
        !menuToggle.contains(event.target)
      ) {
        closeMenu(false);
      }
    });
  }

  /* 4. Scroll Progress & Scroll-to-Top Control */
  const progressBar = document.getElementById("scroll-progress-bar");
  const scrollTopBtn = document.getElementById("scroll-top-btn");
  const scrollRingFill = document.getElementById("scroll-ring-fill");
  const RING_CIRCUMFERENCE = 2 * Math.PI * 21;
  let scrollTicking = false;

  function updateScrollUI() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = docHeight > 0 ? Math.min(Math.max(scrollTop / docHeight, 0), 1) : 0;

    if (progressBar) {
      progressBar.style.width = (ratio * 100).toFixed(2) + "%";
    }
    if (scrollRingFill) {
      scrollRingFill.style.strokeDashoffset = (RING_CIRCUMFERENCE * (1 - ratio)).toFixed(2);
    }
    if (scrollTopBtn) {
      scrollTopBtn.hidden = scrollTop < 320;
    }
    scrollTicking = false;
  }

  window.addEventListener(
    "scroll",
    function () {
      if (!scrollTicking) {
        window.requestAnimationFrame(updateScrollUI);
        scrollTicking = true;
      }
    },
    { passive: true }
  );
  updateScrollUI();

  if (scrollTopBtn) {
    scrollTopBtn.addEventListener("click", function () {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion.matches ? "auto" : "smooth",
      });
    });
  }

  /* 5. Active Section Highlight, OptionWheel Scroll Nav & Scroll Reveal */
  const trackedSections = Array.from(document.querySelectorAll("main > section[id]"));
  const navLinks = Array.from(document.querySelectorAll(".nav-link[data-section]"));
  const sectionIds = ["beranda", "tentang", "proyek", "kontak"];
  const sectionLabels = ["Home", "About", "Projects", "Contact"];
  const wheelRoot = document.getElementById("section-option-wheel");
  let optionWheel = null;

  if (wheelRoot && typeof window.createOptionWheel === "function") {
    optionWheel = window.createOptionWheel(wheelRoot, {
      items: sectionLabels,
      defaultSelected: 0,
      textColor: "#8a8780",
      activeColor: "#ff6352",
      side: "right",
      fontSize: 1.05,
      spacing: 1.85,
      curve: 0.9,
      tilt: 11,
      blur: 1.1,
      fade: 0.32,
      smoothing: 180,
      inset: 20,
      draggable: true,
      onChange: function (index) {
        const targetId = sectionIds[index];
        const el = targetId ? document.getElementById(targetId) : null;
        if (el) {
          el.scrollIntoView({
            behavior: prefersReducedMotion.matches ? "auto" : "smooth",
          });
        }
      },
    });
  }

  if ("IntersectionObserver" in window && trackedSections.length > 0) {
    const sectionObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            navLinks.forEach(function (link) {
              const isMatch = link.getAttribute("data-section") === id;
              link.classList.toggle("is-active", isMatch);
              if (isMatch) link.setAttribute("aria-current", "location");
              else link.removeAttribute("aria-current");
            });
            const idx = sectionIds.indexOf(id);
            if (optionWheel && idx !== -1) {
              optionWheel.setSelected(idx);
            }
          }
        });
      },
      { rootMargin: "-35% 0px -50% 0px", threshold: 0.01 }
    );
    trackedSections.forEach(function (section) {
      sectionObserver.observe(section);
    });
  }

  const revealItems = Array.from(document.querySelectorAll(".reveal"));
  if ("IntersectionObserver" in window && !prefersReducedMotion.matches) {
    const revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -50px 0px", threshold: 0.08 }
    );
    revealItems.forEach(function (item) {
      revealObserver.observe(item);
    });
  } else {
    revealItems.forEach(function (item) {
      item.classList.add("is-visible");
    });
  }

  /* 6. AccordionGallery with Real GitHub Projects */
  const accordionEl = document.getElementById("project-accordion");
  const spotlightTag = document.getElementById("spotlight-tag");
  const spotlightTitle = document.getElementById("spotlight-title");
  const spotlightDesc = document.getElementById("spotlight-desc");
  const spotlightRepoLink = document.getElementById("spotlight-repo-link");

  const githubProjects = [
    {
      image: "assets/tanggap-logo.png",
      width: 921,
      height: 1020,
      fit: "contain",
      alt: "Projek Tanggap Semarang official logo",
      label: "Projek Tanggap Semarang",
      meta: "TypeScript · React 19 · Express 5 · Leaflet · SQLite",
      desc: "Disaster information and emergency response platform for Semarang built with Fullstack JavaScript (React 19, Express 5, Leaflet, SQLite, and AI Assistant).",
      link: "https://github.com/miftahrjierd/Projek-Tanggap-Semarang",
    },
    {
      image: "assets/panggung-lokal-logo.jpeg",
      width: 1254,
      height: 1254,
      alt: "Panggung Lokal visual identity",
      label: "Panggung Lokal",
      meta: "TypeScript · Web Platform",
      desc: "Web platform connecting local Indonesian bands and musicians directly with event organizers, cafes, campuses, and wedding planners in a transparent, curated marketplace.",
      link: "https://github.com/miftahrjierd/panggung-lokal",
    },
    {
      image: "assets/pos-logo.png",
      width: 512,
      height: 512,
      fit: "contain",
      alt: "POS System logo",
      label: "POS System",
      meta: "TypeScript · Rust · Microbusiness",
      desc: "A simple point-of-sale system built to support daily transactions and operational needs of microbusinesses.",
      link: "https://github.com/miftahrjierd/POS-",
    },
    {
      image: "badminton-preview.png",
      width: 777,
      height: 349,
      alt: "Badminton Court Reservation web app preview",
      label: "Badminton Court Reservation",
      meta: "PHP · MySQL",
      desc: "Web-based badminton court booking and reservation system for managing schedules and court availability with PHP and MySQL.",
      link: "https://github.com/miftahrjierd/badminton",
    },
  ];

  function updateSpotlight(index) {
    const item = githubProjects[index] || githubProjects[0];
    if (spotlightTag) spotlightTag.textContent = item.meta;
    if (spotlightTitle) spotlightTitle.textContent = item.label;
    if (spotlightDesc) spotlightDesc.textContent = item.desc;
    if (spotlightRepoLink) spotlightRepoLink.href = item.link;
  }

  if (accordionEl && typeof window.createAccordionGallery === "function") {
    window.createAccordionGallery(accordionEl, {
      items: githubProjects,
      defaultIndex: 0,
      accentColor: "#ff6352",
      overlayColor: "#0a0a0b",
      textColor: "#f4f3ef",
      height: 460,
      gap: 10,
      radius: 14,
      expandRatio: 0.52,
      trigger: "hover",
      grayscale: true,
      showLabels: true,
      onChange: function (index) {
        updateSpotlight(index);
      },
    });
  }

  /* 6b. InfiniteSpiral in Opening View with GitHub Projects */
  const heroSpiralEl = document.getElementById("hero-spiral");
  if (heroSpiralEl && typeof window.createInfiniteSpiral === "function") {
    const spiralBase = githubProjects.map(function (proj) {
      return {
        src: proj.image,
        alt: proj.alt,
        label: proj.label,
        href: proj.link,
        target: "_blank",
        fit: proj.fit || "cover",
      };
    });
    const spiralItems = spiralBase.concat(spiralBase);
    window.createInfiniteSpiral(heroSpiralEl, {
      items: spiralItems,
      animationMode: "all",
      speed: 0.5,
      radius: 135,
      cardWidth: 96,
      cardHeight: 96,
      verticalSpacing: 58,
      perspective: 1000,
      cardRadius: 12,
      centerScale: 1.22,
      edgeBlur: 5,
      cardsPerTurn: 7,
      pauseOnHover: true,
    });
  }

  /* 7. Copy Email */
  const copyEmailBtn = document.getElementById("copy-email-btn");
  const copyFeedback = document.getElementById("copy-feedback");
  let copyTimer = null;

  if (copyEmailBtn && copyFeedback) {
    copyEmailBtn.addEventListener("click", function () {
      const email = copyEmailBtn.getAttribute("data-email") || "miftahfaried018@gmail.com";
      window.clearTimeout(copyTimer);

      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        navigator.clipboard
          .writeText(email)
          .then(function () {
            copyFeedback.textContent = "Email copied.";
          })
          .catch(function () {
            copyFeedback.textContent = "Copy manually: " + email;
          });
      } else {
        copyFeedback.textContent = "Copy manually: " + email;
      }

      copyTimer = window.setTimeout(function () {
        copyFeedback.textContent = "";
      }, 4000);
    });
  }
})();
