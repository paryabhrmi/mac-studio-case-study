(() => {
  const root = document.documentElement;
  const sequence = document.querySelector(".opening-sequence");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const progressBar = document.createElement("div");
  progressBar.className = "reading-progress";
  progressBar.setAttribute("aria-hidden", "true");
  document.body.prepend(progressBar);

  let frame = 0;

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  const updateScrollState = () => {
    frame = 0;

    if (sequence && !reducedMotion.matches && window.innerWidth > 760) {
      const distance = sequence.offsetHeight - window.innerHeight;
      const progress = distance > 0
        ? clamp(-sequence.getBoundingClientRect().top / distance, 0, 1)
        : 0;
      root.style.setProperty("--opening-progress", progress.toFixed(4));
    } else {
      root.style.setProperty("--opening-progress", "0");
    }

    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const readingProgress = scrollable > 0 ? clamp(window.scrollY / scrollable, 0, 1) : 0;
    progressBar.style.transform = "scaleX(" + readingProgress.toFixed(4) + ")";
  };

  const requestUpdate = () => {
    if (!frame) frame = window.requestAnimationFrame(updateScrollState);
  };

  window.addEventListener("scroll", requestUpdate, { passive: true });
  window.addEventListener("resize", requestUpdate, { passive: true });
  reducedMotion.addEventListener?.("change", requestUpdate);

  const revealTargets = document.querySelectorAll([
    ".chapter-content > h2",
    ".chapter-content > .intro",
    ".clarity-evidence-board",
    ".evidence-note",
    ".interaction-evidence",
    ".scroll-evidence",
    ".finding",
    ".research-summary > article",
    ".research-table-wrap",
    ".priority-table",
    ".decision-rule",
    ".prototype-frame-wrap",
    ".mobile-proof",
    ".configuration-comparison",
    ".primary-metric",
    ".measurement-grid > article",
    ".instrumentation",
    ".ai-table-wrap",
    ".ai-boundaries"
  ].join(","));

  if (!reducedMotion.matches && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        currentObserver.unobserve(entry.target);
      });
    }, {
      threshold: 0.12,
      rootMargin: "0px 0px -7% 0px"
    });

    revealTargets.forEach((element, index) => {
      element.classList.add("js-reveal");
      element.style.transitionDelay = (index % 3) * 70 + "ms";
      observer.observe(element);
    });
  }

  requestUpdate();
})();