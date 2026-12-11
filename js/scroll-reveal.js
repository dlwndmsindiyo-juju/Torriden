function setupScrollReveals(gsap, { offset = 24, prepareGrowth } = {}) {
  const main = document.querySelector("main");
  if (!main) return;

  gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", (context) => {
    const sections = [...main.querySelectorAll(":scope > section")];
    const pending = new Map();
    const events = new AbortController();
    let frame = null;

    context.add("revealSection", (section, instant = false) => {
      pending.delete(section);
      gsap.to(section, {
        opacity: 1,
        ...(offset ? { y: 0 } : {}),
        duration: instant ? 0 : 0.75,
        ease: "power2.out",
        overwrite: "auto",
        clearProps: offset ? "opacity,transform" : "opacity",
      });
    });

    context.add("scan", () => {
      frame = null;
      const triggerLine = window.innerHeight * 0.9;
      const ready = [...pending].filter(([element]) => {
        const top = element.getBoundingClientRect().top - gsap.getProperty(element, "y");
        return top <= triggerLine;
      });

      for (const [element, play] of ready) {
        pending.delete(element);
        play();
      }
    });

    for (const section of sections) {
      gsap.set(section, { opacity: 0, ...(offset ? { y: offset } : {}) });
      pending.set(section, () => context.revealSection(section));
    }

    const growth = prepareGrowth && main.querySelector(":scope > .growth-wrap");
    const growthAnimation = growth ? prepareGrowth(gsap, growth) : null;
    if (growthAnimation) pending.set(growthAnimation.target, growthAnimation.play);

    const companyStats = main.querySelector(".company-stats");
    if (companyStats) {
      const items = companyStats.querySelectorAll(":scope > li");
      const revealStats = gsap.from(items, {
        opacity: 0,
        y: 16,
        duration: 0.4,
        stagger: 0.17,
        ease: "power2.out",
        paused: true,
      });
      pending.set(companyStats, () => revealStats.play());
    }

    function requestScan() {
      if (frame === null && pending.size) frame = window.requestAnimationFrame(context.scan);
    }

    window.addEventListener("scroll", requestScan, { passive: true, signal: events.signal });
    window.addEventListener("resize", requestScan, { signal: events.signal });
    window.addEventListener("load", requestScan, { signal: events.signal });
    main.addEventListener("focusin", (event) => {
      const section = event.target.closest("main > section");
      if (
        section &&
        event.target.matches(":focus-visible") &&
        (pending.has(section) || section.style.opacity)
      ) {
        context.revealSection(section, true);
      }
    }, { signal: events.signal });

    requestScan();
    return () => {
      events.abort();
      growthAnimation?.disconnect();
      if (frame !== null) window.cancelAnimationFrame(frame);
    };
  });
}

if (window.gsap && document.currentScript?.hasAttribute("data-scroll-reveal")) {
  setupScrollReveals(window.gsap, {
    offset: document.currentScript.dataset.scrollReveal === "fade" ? 0 : 24,
  });
}

for (const photo of document.querySelectorAll(".company-page :is(.company-growth-image, .office-gallery img)")) {
  if (photo.complete) continue;

  photo.classList.add("photo-loading");
  photo.decode().catch(() => {}).then(() => photo.classList.remove("photo-loading"));
}
