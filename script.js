(() => {
  "use strict";

  const root = document.documentElement;
  const themeToggle = document.getElementById("theme-toggle");
  const themeLabel = themeToggle ? themeToggle.querySelector(".theme-label") : null;
  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointerQuery = window.matchMedia("(hover: hover) and (pointer: fine)");

  function applyTheme(theme) {
    root.setAttribute("data-bs-theme", theme);
    if (!themeToggle) return;

    const isDark = theme === "dark";
    themeToggle.setAttribute("aria-pressed", String(isDark));
    if (themeLabel) {
      themeLabel.textContent = isDark ? "โหมดสว่าง" : "โหมดมืด";
    }
  }

  function toggleTheme() {
    const currentTheme = root.getAttribute("data-bs-theme") === "dark" ? "dark" : "light";
    const nextTheme = currentTheme === "dark" ? "light" : "dark";

    if (themeToggle) {
      themeToggle.classList.remove("is-toggling");
      void themeToggle.offsetWidth;
      themeToggle.classList.add("is-toggling");
    }

    applyTheme(nextTheme);
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", toggleTheme);
  }

  const typingTarget = document.getElementById("typing-role");
  if (typingTarget && !reducedMotionQuery.matches) {
    const rawRoles = typingTarget.getAttribute("data-roles") || "";
    const roles = rawRoles.split("|").map((item) => item.trim()).filter(Boolean);

    if (roles.length > 1) {
      let roleIndex = 0;
      let charIndex = roles[0].length;
      let isDeleting = true;

      function tickTyping() {
        const currentRole = roles[roleIndex];

        if (isDeleting) {
          charIndex -= 1;
          typingTarget.textContent = currentRole.slice(0, charIndex);

          if (charIndex <= 0) {
            isDeleting = false;
            roleIndex = (roleIndex + 1) % roles.length;
            window.setTimeout(tickTyping, 280);
            return;
          }
          window.setTimeout(tickTyping, 36);
        } else {
          charIndex += 1;
          typingTarget.textContent = currentRole.slice(0, charIndex);

          if (charIndex >= currentRole.length) {
            isDeleting = true;
            window.setTimeout(tickTyping, 1900);
            return;
          }
          window.setTimeout(tickTyping, 62);
        }
      }

      window.setTimeout(tickTyping, 1800);
    }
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
  const ecgTrace = document.getElementById("ecg-trace");
  const backToTopBtn = document.getElementById("back-to-top");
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

    if (backToTopBtn) {
      backToTopBtn.classList.toggle("is-visible", scrollTop > 240);
      backToTopBtn.style.setProperty("--scroll-progress", pageProgress.toFixed(4));
    }

    if (reducedMotionQuery.matches) {
      timelineItems.forEach((item) => item.classList.add("is-reached"));
      zoomCards.forEach((card) => card.style.setProperty("--scroll-zoom", "1"));
      if (ecgTrace) ecgTrace.style.setProperty("--ecg-progress", "1");
      return;
    }

    if (heroSection) {
      const heroHeight = heroSection.offsetHeight || 1;
      const heroProgress = clamp(scrollTop / (heroHeight * 0.85), 0, 1);
      heroSection.style.setProperty("--hero-progress", heroProgress.toFixed(4));
    }

    if (ecgTrace) {
      const ecgRect = ecgTrace.getBoundingClientRect();
      const startY = window.innerHeight * 0.92;
      const endY = window.innerHeight * 0.25;
      const ecgProgress = clamp((startY - ecgRect.top) / (startY - endY || 1), 0.08, 1);
      ecgTrace.style.setProperty("--ecg-progress", ecgProgress.toFixed(4));
    }

    const viewportCenter = window.innerHeight * 0.5;
    const maxDistance = window.innerHeight * 0.75 || 1;
    const isMobile = window.innerWidth < 768;
    const minZoom = isMobile ? 0.96 : 0.94;
    const maxZoom = isMobile ? 1.01 : 1.025;

    zoomCards.forEach((card) => {
      if (card.closest(".is-filtered-out")) return;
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

  if (finePointerQuery.matches && !reducedMotionQuery.matches) {
    zoomCards.forEach((card) => {
      card.addEventListener("mousemove", (event) => {
        const rect = card.getBoundingClientRect();
        const relX = (event.clientX - rect.left) / (rect.width || 1) - 0.5;
        const relY = (event.clientY - rect.top) / (rect.height || 1) - 0.5;
        const tiltY = clamp(relX * 8, -4.5, 4.5);
        const tiltX = clamp(-relY * 8, -4.5, 4.5);

        card.classList.add("is-tilting");
        card.style.setProperty("--tilt-x", `${tiltX.toFixed(2)}deg`);
        card.style.setProperty("--tilt-y", `${tiltY.toFixed(2)}deg`);
        card.style.setProperty("--tilt-lift", "-4px");
      });

      card.addEventListener("mouseleave", () => {
        card.classList.remove("is-tilting");
        card.style.setProperty("--tilt-x", "0deg");
        card.style.setProperty("--tilt-y", "0deg");
        card.style.setProperty("--tilt-lift", "0px");
      });
    });
  }

  const filterButtons = document.querySelectorAll(".filter-btn");
  const projectColumns = document.querySelectorAll("#projects-grid > [data-category]");

  if (filterButtons.length && projectColumns.length) {
    filterButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const selected = button.getAttribute("data-filter") || "all";

        filterButtons.forEach((btn) => {
          const isActive = btn === button;
          btn.classList.toggle("active", isActive);
          btn.setAttribute("aria-pressed", String(isActive));
        });

        projectColumns.forEach((col) => {
          const matches = selected === "all" || col.getAttribute("data-category") === selected;
          col.classList.toggle("is-filtered-out", !matches);

          if (matches) {
            col.classList.add("is-visible");
            if (!reducedMotionQuery.matches) {
              col.classList.remove("filter-pop");
              void col.offsetWidth;
              col.classList.add("filter-pop");
            }
          }
        });

        updateScrollDrivenAnimations();
      });
    });
  }

  const copyEmailBtn = document.getElementById("copy-email-btn");
  const copyFeedback = document.getElementById("copy-feedback");

  function launchConfetti(originEl) {
    if (reducedMotionQuery.matches || !originEl) return;

    const rect = originEl.getBoundingClientRect();
    const originX = rect.left + rect.width * 0.5;
    const originY = rect.top + rect.height * 0.5;
    const colors = ["var(--portfolio-accent)", "var(--portfolio-blue)", "#ffffff"];

    for (let i = 0; i < 16; i += 1) {
      const piece = document.createElement("span");
      piece.className = "confetti-piece";
      const angle = (Math.PI * 2 * i) / 16 + (Math.random() - 0.5) * 0.35;
      const distance = 45 + Math.random() * 75;
      const tx = Math.cos(angle) * distance;
      const ty = Math.sin(angle) * distance - 30;
      const rot = (Math.random() - 0.5) * 360;

      piece.style.left = `${originX}px`;
      piece.style.top = `${originY}px`;
      piece.style.backgroundColor = colors[i % colors.length];
      piece.style.setProperty("--tx", `${tx.toFixed(1)}px`);
      piece.style.setProperty("--ty", `${ty.toFixed(1)}px`);
      piece.style.setProperty("--rot", `${rot.toFixed(0)}deg`);
      document.body.appendChild(piece);

      window.setTimeout(() => {
        piece.remove();
      }, 900);
    }
  }

  function fallbackCopyText(text) {
    const helper = document.createElement("textarea");
    helper.value = text;
    helper.setAttribute("readonly", "");
    helper.style.position = "fixed";
    helper.style.opacity = "0";
    document.body.appendChild(helper);
    helper.select();
    const copied = document.execCommand("copy");
    helper.remove();
    return copied;
  }

  if (copyEmailBtn) {
    let resetTimerId = null;
    copyEmailBtn.addEventListener("click", async () => {
      const email = copyEmailBtn.getAttribute("data-email") || "";
      if (!email) return;

      let success = false;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        try {
          await navigator.clipboard.writeText(email);
          success = true;
        } catch {
          success = fallbackCopyText(email);
        }
      } else {
        success = fallbackCopyText(email);
      }

      if (copyFeedback) {
        copyFeedback.textContent = success
          ? `คัดลอก ${email} แล้ว!`
          : "ไม่สามารถคัดลอกอัตโนมัติได้ กรุณาคัดลอกอีเมลจากปุ่มด้านซ้ายครับ";
      }

      if (success) {
        copyEmailBtn.textContent = "คัดลอกแล้ว ✓";
        launchConfetti(copyEmailBtn);
        if (resetTimerId) window.clearTimeout(resetTimerId);
        resetTimerId = window.setTimeout(() => {
          copyEmailBtn.textContent = "คัดลอกอีเมล";
        }, 2200);
      }
    });
  }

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
