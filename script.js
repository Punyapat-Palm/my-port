(() => {
  "use strict";

  // แก้ไขค่าเริ่มต้นของโหมดสีตรงนี้ได้ ("light" หรือ "dark")
  const DEFAULT_THEME = "light";

  const root = document.documentElement;
  const themeToggle = document.getElementById("theme-toggle");
  const themeLabel = themeToggle ? themeToggle.querySelector(".theme-label") : null;
  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  function applyTheme(theme) {
    root.setAttribute("data-bs-theme", theme);
    if (!themeToggle) return;

    const isDark = theme === "dark";
    themeToggle.setAttribute("aria-pressed", String(isDark));
    if (themeLabel) {
      themeLabel.textContent = isDark ? "โหมดสว่าง" : "โหมดมืด";
    }
  }

  applyTheme(DEFAULT_THEME);

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const currentTheme = root.getAttribute("data-bs-theme") === "dark" ? "dark" : "light";
      const nextTheme = currentTheme === "dark" ? "light" : "dark";

      themeToggle.classList.remove("is-toggling");
      void themeToggle.offsetWidth;
      themeToggle.classList.add("is-toggling");

      applyTheme(nextTheme);
    });
  }

  const revealElements = document.querySelectorAll(".reveal");
  revealElements.forEach((el, index) => {
    const parentRow = el.closest(".row");
    if (parentRow) {
      const rowSiblings = Array.from(parentRow.querySelectorAll(":scope > .reveal"));
      const siblingIndex = rowSiblings.indexOf(el);
      if (siblingIndex > 0) {
        el.style.setProperty("--reveal-delay", `${siblingIndex * 110}ms`);
      }
    } else if (index === 0) {
      el.style.setProperty("--reveal-delay", "0ms");
    }
  });

  if (!reducedMotionQuery.matches && "IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          entry.target.classList.toggle("is-visible", entry.isIntersecting);
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add("is-visible"));
  }

  const scrollProgressBar = document.getElementById("scroll-progress");
  const heroSection = document.getElementById("home");
  const timelineList = document.querySelector(".timeline-list");
  const timelineItems = document.querySelectorAll(".timeline-item");
  const zoomCards = document.querySelectorAll(".portfolio-card");

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function updateScrollDrivenAnimations() {
    const scrollTop = window.scrollY || window.pageYOffset;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const pageProgress = maxScroll > 0 ? clamp(scrollTop / maxScroll, 0, 1) : 0;

    if (scrollProgressBar) {
      scrollProgressBar.style.setProperty("--scroll-progress", pageProgress.toFixed(4));
    }

    if (reducedMotionQuery.matches) {
      timelineItems.forEach((item) => item.classList.add("is-reached"));
      zoomCards.forEach((card) => card.style.setProperty("--scroll-zoom", "1"));
      return;
    }

    if (heroSection) {
      const heroHeight = heroSection.offsetHeight || 1;
      const heroProgress = clamp(scrollTop / (heroHeight * 0.85), 0, 1);
      heroSection.style.setProperty("--hero-progress", heroProgress.toFixed(4));
    }

    const viewportCenter = window.innerHeight * 0.5;
    const maxDistance = window.innerHeight * 0.75 || 1;
    const isMobile = window.innerWidth < 768;
    const minZoom = isMobile ? 0.96 : 0.94;
    const maxZoom = isMobile ? 1.01 : 1.025;

    zoomCards.forEach((card) => {
      const rect = card.getBoundingClientRect();
      const cardCenter = rect.top + rect.height * 0.5;
      const distanceRatio = clamp(Math.abs(cardCenter - viewportCenter) / maxDistance, 0, 1);
      const focusFactor = 1 - distanceRatio;
      const zoomScale = minZoom + (maxZoom - minZoom) * focusFactor;
      card.style.setProperty("--scroll-zoom", zoomScale.toFixed(4));
    });

    if (timelineList) {
      const rect = timelineList.getBoundingClientRect();
      const triggerY = window.innerHeight * 0.7;
      const rawProgress = (triggerY - rect.top) / (rect.height || 1);
      const timelineProgress = clamp(rawProgress, 0, 1);
      timelineList.style.setProperty("--timeline-progress", timelineProgress.toFixed(4));

      timelineItems.forEach((item) => {
        const itemRect = item.getBoundingClientRect();
        item.classList.toggle("is-reached", itemRect.top <= triggerY);
      });
    }
  }

  let isTicking = false;
  function onScrollOrResize() {
    if (isTicking) return;
    isTicking = true;
    window.requestAnimationFrame(() => {
      updateScrollDrivenAnimations();
      isTicking = false;
    });
  }

  window.addEventListener("scroll", onScrollOrResize, { passive: true });
  window.addEventListener("resize", onScrollOrResize, { passive: true });
  updateScrollDrivenAnimations();

  const sections = document.querySelectorAll("main section[id]");
  const navLinks = document.querySelectorAll(".navbar-nav .nav-link");

  if ("IntersectionObserver" in window && sections.length && navLinks.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const activeId = entry.target.getAttribute("id");
          navLinks.forEach((link) => {
            const isMatch = link.getAttribute("href") === `#${activeId}`;
            link.classList.toggle("active", isMatch);
          });
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );

    sections.forEach((section) => navObserver.observe(section));
  }

  const navbarCollapse = document.getElementById("mainNavbar");
  if (navbarCollapse && typeof bootstrap !== "undefined") {
    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        if (navbarCollapse.classList.contains("show")) {
          const instance = bootstrap.Collapse.getOrCreateInstance(navbarCollapse);
          instance.hide();
        }
      });
    });
  }
})();
