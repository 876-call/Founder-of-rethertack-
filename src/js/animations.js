export function initAnimations(performance) {
  let observer = null;
  const refresh = (root = document) => {
    const items = root.querySelectorAll ? root.querySelectorAll(".reveal:not([data-reveal-bound])") : [];
    if (performance.profile === "low" || performance.reducedMotion || !("IntersectionObserver" in window)) {
      items.forEach(element => {
        element.classList.add("is-visible");
        element.dataset.revealBound = "1";
      });
      return;
    }
    if (!observer) {
      observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      }, {
        threshold: performance.profile === "high" ? 0.08 : 0.12,
        rootMargin: "0px 0px -28px 0px"
      });
    }
    items.forEach(element => {
      element.dataset.revealBound = "1";
      observer.observe(element);
    });
  };

  refresh();
  const progress = document.querySelector("#scroll-progress");
  let ticking = false;
  const updateProgress = () => {
    ticking = false;
    if (!progress) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = `${max > 0 ? Math.min(100, window.scrollY / max * 100) : 0}%`;
  };
  window.addEventListener("scroll", () => {
    if (!ticking) {
      requestAnimationFrame(updateProgress);
      ticking = true;
    }
  }, { passive: true });

  window.IdentityMotion = { refresh };
}
