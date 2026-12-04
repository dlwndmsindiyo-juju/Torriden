const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const hero = document.querySelector(".hero-wrap");
const slides = [...hero.querySelectorAll("[data-hero-slide]")];
const slideButtons = [...hero.querySelectorAll("[data-hero-index]")];
const autoplayButton = hero.querySelector(".hero-autoplay");
const slideInterval = 6000;
let activeSlide = 0;
let autoplayEnabled = !reducedMotion.matches;
let autoplayTimer;
let slideAnimation;

function showSlide(index) {
  if (index === activeSlide) return;

  slideAnimation?.revert();
  slides[activeSlide].hidden = true;
  slideButtons[activeSlide].setAttribute("aria-pressed", "false");
  const slide = slides[index];
  slide.hidden = false;
  slideButtons[index].setAttribute("aria-pressed", "true");
  activeSlide = index;

  if (!reducedMotion.matches && window.gsap) {
    slideAnimation = window.gsap.fromTo(
      slide.querySelector(".hero-copy"),
      { opacity: 0, x: 18 },
      {
        opacity: 1,
        x: 0,
        duration: 0.45,
        ease: "power2.out",
        clearProps: "opacity,transform",
      },
    );
  }
}

function scheduleAutoplay() {
  window.clearTimeout(autoplayTimer);
  const slideHasFocus = slides[activeSlide].contains(document.activeElement);
  if (
    !autoplayEnabled ||
    document.hidden ||
    slideHasFocus ||
    hero.matches(":hover")
  )
    return;

  autoplayTimer = window.setTimeout(() => {
    showSlide((activeSlide + 1) % slides.length);
    scheduleAutoplay();
  }, slideInterval);
}

function setAutoplay(enabled) {
  autoplayEnabled = enabled;
  autoplayButton.setAttribute(
    "aria-label",
    enabled ? "배너 자동 넘김 정지" : "배너 자동 넘김 시작",
  );
  autoplayButton.firstElementChild.textContent = enabled ? "Ⅱ" : "▶";
  scheduleAutoplay();
}

slideButtons.forEach((button, index) => {
  button.addEventListener("click", () => {
    showSlide(index);
    scheduleAutoplay();
  });
});

autoplayButton.hidden = false;
autoplayButton.addEventListener("click", () => setAutoplay(!autoplayEnabled));
hero.addEventListener("mouseenter", scheduleAutoplay);
hero.addEventListener("mouseleave", scheduleAutoplay);
hero.addEventListener("focusin", scheduleAutoplay);
hero.addEventListener("focusout", () =>
  window.requestAnimationFrame(scheduleAutoplay),
);
document.addEventListener("visibilitychange", scheduleAutoplay);
reducedMotion.addEventListener("change", () => {
  if (reducedMotion.matches) slideAnimation?.revert();
  setAutoplay(!reducedMotion.matches);
});
setAutoplay(autoplayEnabled);

const tabs = [...document.querySelectorAll(".skin-tabs [role='tab']")];

function selectTab(selectedTab) {
  tabs.forEach((tab) => {
    const active = tab === selectedTab;
    const panel = document.getElementById(tab.getAttribute("aria-controls"));
    tab.setAttribute("aria-selected", String(active));
    tab.tabIndex = active ? 0 : -1;
    panel.hidden = !active;
  });
}

tabs.forEach((tab, index) => {
  tab.addEventListener("click", () => selectTab(tab));
  tab.addEventListener("keydown", (event) => {
    let nextIndex;

    switch (event.key) {
      case "ArrowLeft":
        nextIndex = (index - 1 + tabs.length) % tabs.length;
        break;
      case "ArrowRight":
        nextIndex = (index + 1) % tabs.length;
        break;
      case "Home":
        nextIndex = 0;
        break;
      case "End":
        nextIndex = tabs.length - 1;
        break;
      default:
        return;
    }

    event.preventDefault();
    selectTab(tabs[nextIndex]);
    tabs[nextIndex].focus();
  });
});

document.querySelectorAll(".skin-image[data-animation]").forEach((image) => {
  const poster = image.getAttribute("src");
  let inView = false;
  let pendingLoad;

  function updatePlayback() {
    if (!inView || reducedMotion.matches || document.hidden) {
      pendingLoad = null;
      if (image.getAttribute("src") !== poster) image.src = poster;
      return;
    }

    const animation = new Image();
    pendingLoad = animation;
    animation.addEventListener(
      "load",
      () => {
        if (pendingLoad !== animation || image.closest("[hidden]")) return;
        image.src = image.dataset.animation;
      },
      { once: true },
    );
    animation.src = image.dataset.animation;
  }

  const observer = new IntersectionObserver(
    ([entry]) => {
      inView = entry.isIntersecting && entry.intersectionRatio >= 0.25;
      updatePlayback();
    },
    { threshold: 0.25 },
  );
  observer.observe(image);
  reducedMotion.addEventListener("change", updatePlayback);
  document.addEventListener("visibilitychange", updatePlayback);
});

function prepareGrowthAnimation(gsap, growth) {
  const chart = growth.querySelector(".growth-chart");
  const columns = growth.querySelectorAll(".growth-column");
  const values = growth.querySelectorAll(".growth-value");
  const curve = growth.querySelector(".growth-curve");
  const bubbles = [...growth.querySelectorAll(".growth-bubbles li")];
  const tilts = [-12, 15, -16, 11, -13, 9];

  gsap.set(columns, { scaleY: 0, transformOrigin: "center bottom" });
  gsap.set(values, { opacity: 0, y: 8 });
  gsap.set(curve, { clipPath: "inset(0 100% 0 0)" });
  gsap.set(bubbles, { opacity: 0 });

  const floating = gsap.timeline({ paused: true });
  bubbles.forEach((bubble, index) => {
    floating.to(
      bubble,
      {
        xPercent: [3, -4, 3, -2, 4, -3][index],
        yPercent: [-7, 5, -6, -5, 6, -7][index],
        rotation: tilts[index] / 3,
        duration: [2.4, 2.9, 2.6, 3, 2.5, 2.8][index],
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      },
      index * 0.14,
    );
  });

  let inView = false;
  let introComplete = false;
  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    floating.paused(!inView || !introComplete);
  });
  observer.observe(growth);

  return {
    target: chart,
    disconnect: () => observer.disconnect(),
    play() {
      const chartBounds = chart.getBoundingClientRect();
      const centerX = chartBounds.left + chartBounds.width / 2;
      const centerY = chartBounds.top + chartBounds.height / 2;
      const launchOffsets = bubbles.map((bubble) => {
        const bounds = bubble.getBoundingClientRect();
        return {
          x: centerX - bounds.left - bounds.width / 2,
          y: centerY - bounds.top - bounds.height / 2,
        };
      });

      gsap
        .timeline({
          onComplete() {
            introComplete = true;
            if (inView) floating.play();
          },
        })
        .to(
          columns,
          { scaleY: 1, duration: 0.42, stagger: 0.18, ease: "power2.out" },
          0,
        )
        .to(
          values,
          {
            opacity: 1,
            y: 0,
            duration: 0.32,
            stagger: 0.18,
            ease: "power2.out",
          },
          0.2,
        )
        .to(
          curve,
          { clipPath: "inset(0 0% 0 0)", duration: 0.65, ease: "power2.inOut" },
          0.38,
        )
        .fromTo(
          bubbles,
          {
            x: (index) => launchOffsets[index].x,
            y: (index) => launchOffsets[index].y,
            scale: 0.22,
            rotation: (index) => -tilts[index],
            opacity: 0,
          },
          {
            x: 0,
            y: 0,
            scale: 1,
            rotation: (index) => tilts[index],
            opacity: 1,
            duration: 0.78,
            stagger: 0.09,
            ease: "back.out(1.4)",
          },
          0.95,
        )
        .to(
          bubbles,
          {
            rotation: 0,
            duration: 0.72,
            stagger: 0.09,
            ease: "sine.inOut",
            clearProps: "opacity,transform",
          },
          1.73,
        );
    },
  };
}

function setupScrollReveals(gsap) {
  const motion = gsap.matchMedia();

  motion.add("(prefers-reduced-motion: no-preference)", (context) => {
    const sections = [...document.querySelectorAll("main > section")];
    const pending = new Map();
    const events = new AbortController();
    let frame = null;

    function reveal(section, instant = false) {
      pending.delete(section);
      gsap.to(section, {
        opacity: 1,
        y: 0,
        duration: instant ? 0 : 0.75,
        ease: "power2.out",
        overwrite: "auto",
        clearProps: "opacity,transform",
      });
    }

    context.add("revealSection", reveal);
    context.add("scan", () => {
      frame = null;
      const triggerLine = window.innerHeight * 0.9;
      const ready = [...pending].filter(([element]) => {
        const top =
          element.getBoundingClientRect().top - gsap.getProperty(element, "y");
        return top <= triggerLine;
      });

      for (const [element, play] of ready) {
        pending.delete(element);
        play();
      }
    });

    for (const section of sections) {
      gsap.set(section, { opacity: 0, y: 24 });
      pending.set(section, () => context.revealSection(section));
    }

    const growth = sections.find((section) =>
      section.classList.contains("growth-wrap"),
    );
    const growthAnimation = growth
      ? prepareGrowthAnimation(gsap, growth)
      : null;
    if (growthAnimation)
      pending.set(growthAnimation.target, growthAnimation.play);

    function requestScan() {
      if (frame === null) frame = window.requestAnimationFrame(context.scan);
    }

    window.addEventListener("scroll", requestScan, {
      passive: true,
      signal: events.signal,
    });
    window.addEventListener("resize", requestScan, { signal: events.signal });
    document.querySelector("main").addEventListener(
      "focusin",
      (event) => {
        const section = event.target.closest("main > section");
        if (section && (pending.has(section) || section.style.opacity)) {
          context.revealSection(section, true);
        }
      },
      { signal: events.signal },
    );

    requestScan();

    return () => {
      events.abort();
      growthAnimation?.disconnect();
      if (frame !== null) window.cancelAnimationFrame(frame);
    };
  });
}

if (window.gsap) setupScrollReveals(window.gsap);
