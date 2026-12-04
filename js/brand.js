const chapters = [...document.querySelectorAll(".brand-stage")];
const chapterControls = document.querySelector(".brand-control-anchor");
const chapterButtons = [...chapterControls.querySelectorAll("[data-brand-step]")];
const chapterReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let activeChapter = 0;
let scrollAnimation;
let pendingChapterScan = false;

function updateChapter() {
  pendingChapterScan = false;
  const readingLine = window.innerHeight / 2;
  activeChapter = Math.max(0, chapters.findLastIndex((chapter) =>
    chapter.getBoundingClientRect().top <= readingLine,
  ));
  chapterButtons[0].setAttribute("aria-disabled", String(activeChapter === 0));
  chapterButtons[1].setAttribute("aria-disabled", String(activeChapter === chapters.length - 1));
}

function requestChapterScan() {
  if (pendingChapterScan) return;
  pendingChapterScan = true;
  window.requestAnimationFrame(updateChapter);
}

chapterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const chapter = chapters[activeChapter + Number(button.dataset.brandStep)];
    if (!chapter) return;

    scrollAnimation?.kill();
    if (chapterReducedMotion.matches || !window.gsap) {
      chapter.scrollIntoView();
      return;
    }

    const position = { y: window.scrollY };
    const destination = position.y + chapter.getBoundingClientRect().top;
    scrollAnimation = window.gsap.to(position, {
      y: destination,
      duration: 0.7,
      ease: "power2.inOut",
      onUpdate: () => window.scrollTo(0, position.y),
    });
  });
});

window.addEventListener("scroll", requestChapterScan, { passive: true });
window.addEventListener("resize", requestChapterScan);
window.addEventListener("wheel", () => scrollAnimation?.kill(), { passive: true });
window.addEventListener("touchstart", () => scrollAnimation?.kill(), { passive: true });
chapterReducedMotion.addEventListener("change", () => scrollAnimation?.kill());
chapterControls.hidden = false;
updateChapter();
