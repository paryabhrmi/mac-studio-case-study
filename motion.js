(() => {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const progressBar = document.createElement("div");
  progressBar.className = "reading-progress";
  progressBar.setAttribute("aria-hidden", "true");
  document.body.prepend(progressBar);

  let frame = 0;
  const updateReadingProgress = () => {
    frame = 0;
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
    progressBar.style.transform = "scaleX(" + progress.toFixed(4) + ")";
  };
  const requestUpdate = () => {
    if (!frame) frame = window.requestAnimationFrame(updateReadingProgress);
  };

  window.addEventListener("scroll", requestUpdate, { passive: true });
  window.addEventListener("resize", requestUpdate, { passive: true });
  window.addEventListener("load", requestUpdate, { once: true });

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
    ".recommendation-model",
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
    }, { threshold: 0.08, rootMargin: "0px 0px -5% 0px" });

    revealTargets.forEach((element, index) => {
      element.classList.add("js-reveal");
      element.style.transitionDelay = (index % 2) * 55 + "ms";
      observer.observe(element);
    });
  }

  requestUpdate();
})();