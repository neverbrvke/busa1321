(() => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const hamburger = document.getElementById("hamburger");
  const navList = document.getElementById("nav-list");
  const navLinks = navList ? Array.from(navList.querySelectorAll('a[href^="#"]')) : [];
  const sections = Array.from(document.querySelectorAll("main section[id]"));
  const progress = document.getElementById("scroll-progress");
  const headshot = document.getElementById("headshot");
  const fallback = document.getElementById("headshot-fallback");

  function closeMenu() {
    if (!hamburger || !navList) return;
    navList.classList.remove("is-open");
    hamburger.classList.remove("is-open");
    hamburger.setAttribute("aria-expanded", "false");
    hamburger.setAttribute("aria-label", "Open menu");
  }

  function openMenu() {
    navList.classList.add("is-open");
    hamburger.classList.add("is-open");
    hamburger.setAttribute("aria-expanded", "true");
    hamburger.setAttribute("aria-label", "Close menu");
  }

  if (hamburger && navList) {
    hamburger.addEventListener("click", () => {
      const open = hamburger.getAttribute("aria-expanded") === "true";
      if (open) closeMenu();
      else openMenu();
    });

    navList.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => closeMenu());
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeMenu();
    });
  }

  // Headshot fallback if the file is missing
  if (headshot && fallback) {
    const showFallback = () => {
      headshot.style.display = "none";
      fallback.hidden = false;
    };
    headshot.addEventListener("error", showFallback);
    if (headshot.complete && headshot.naturalWidth === 0) showFallback();
  }

  // Scroll reveal
  const revealEls = Array.from(document.querySelectorAll(".reveal"));
  revealEls.forEach((el) => {
    if (el.dataset.delay) el.style.setProperty("--delay", el.dataset.delay);
  });

  if (reduce) {
    revealEls.forEach((el) => el.classList.add("is-in"));
  } else if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-in"));
  }

  // Active section in nav
  function setActive(id) {
    navLinks.forEach((link) => {
      const match = link.getAttribute("href") === `#${id}`;
      link.classList.toggle("is-active", match);
      if (match) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }

  if ("IntersectionObserver" in window && sections.length) {
    const navIo = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-40% 0px -45% 0px", threshold: [0, 0.25, 0.5, 1] }
    );
    sections.forEach((s) => navIo.observe(s));
  }

  // Scroll progress
  function updateProgress() {
    if (!progress) return;
    const doc = document.documentElement;
    const max = doc.scrollHeight - doc.clientHeight;
    const pct = max > 0 ? (doc.scrollTop / max) * 100 : 0;
    progress.style.width = `${pct}%`;
  }
  window.addEventListener("scroll", updateProgress, { passive: true });
  updateProgress();

  // Subtle tilt on artifact cards (pointer devices only)
  if (!reduce && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    const cards = document.querySelectorAll(".artifact-card");
    const maxTilt = 7;
    cards.forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        const rx = (0.5 - y) * maxTilt;
        const ry = (x - 0.5) * maxTilt;
        card.style.transform = `perspective(800px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-8px)`;
      });
      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });
    });
  }
})();
