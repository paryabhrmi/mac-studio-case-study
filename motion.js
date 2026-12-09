(() => {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const hero = document.querySelector(".hero");

  const setHeroMotion = () => {
    if (!hero) return;

    if (reducedMotion.matches) {
      hero.style.setProperty("--hero-copy-shift", "0px");
      hero.style.setProperty("--hero-copy-opacity", "1");
      hero.style.setProperty("--hero-image-shift", "0px");
      hero.style.setProperty("--hero-image-scale", "1");
      hero.style.setProperty("--hero-image-opacity", "1");
      return;
    }

    const scrollableDistance = Math.max(1, hero.offsetHeight - window.innerHeight);
    const progress = Math.min(
      1,
      Math.max(0, -hero.getBoundingClientRect().top / scrollableDistance),
    );

    hero.style.setProperty("--hero-copy-shift", String(-22 * progress) + "px");
    hero.style.setProperty("--hero-copy-opacity", String(1 - 0.28 * progress));
    hero.style.setProperty("--hero-image-shift", String(-12 * progress) + "px");
    hero.style.setProperty("--hero-image-scale", String(1 + 0.055 * progress));
    hero.style.setProperty("--hero-image-opacity", String(1 - 0.04 * progress));
  };

  let animationFrame = 0;
  const scheduleHeroMotion = () => {
    if (animationFrame) return;

    animationFrame = window.requestAnimationFrame(() => {
      setHeroMotion();
      animationFrame = 0;
    });
  };

  if (hero) {
    setHeroMotion();
    window.addEventListener("scroll", scheduleHeroMotion, { passive: true });
    window.addEventListener("resize", scheduleHeroMotion);
    reducedMotion.addEventListener?.("change", scheduleHeroMotion);
  }

  if (!reducedMotion.matches && "IntersectionObserver" in window) {
    const revealTargets = document.querySelectorAll(
      ".chapter, .stat-item, .evidence-figure, .finding, .primary-metric, .measurement-grid article",
    );

    revealTargets.forEach((element) => element.classList.add("reveal-on-scroll"));

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-revealed");
          observer.unobserve(entry.target);
        });
      },
      {
        rootMargin: "0px 0px -8% 0px",
        threshold: 0.08,
      },
    );

    revealTargets.forEach((element) => revealObserver.observe(element));
  }

  if ("IntersectionObserver" in window) {
    const navigationLinks = [...document.querySelectorAll(".site-nav a[href^='#']")];
    const navigationTargets = navigationLinks
      .map((link) => document.querySelector(link.getAttribute("href")))
      .filter(Boolean);

    const navigationObserver = new IntersectionObserver(
      (entries) => {
        const current = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

        if (!current) return;

        navigationLinks.forEach((link) => {
          const active = link.getAttribute("href") === "#" + current.target.id;
          if (active) link.setAttribute("aria-current", "location");
          else link.removeAttribute("aria-current");
        });
      },
      {
        rootMargin: "-18% 0px -68% 0px",
        threshold: [0, 0.1, 0.25, 0.5],
      },
    );

    navigationTargets.forEach((target) => navigationObserver.observe(target));
  }
})();