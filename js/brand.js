const chapters = [...document.querySelectorAll(".brand-stage")];
const header = document.querySelector("header");
const gsap = window.gsap;
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const fullPageLayout = window.matchMedia("(min-width: 47.5625rem) and (min-height: 40.625rem)");
const panelDuration = 0.7;
let activeChapter = 0;
let targetChapter = null;
let scrollAnimation;
let scanPending = false;
let wheelTotal = 0;
let wheelDirection = 0;
let lastWheelAt = -Infinity;
let wheelUsed = false;
let reveals = [];
let dragStart;

function chapterOffset(chapter) {
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  return Math.min(maxScroll, chapter.getBoundingClientRect().top + window.scrollY - header.offsetHeight);
}

function revealChapter(index) {
  const reveal = reveals[index];
  if (reveal && reveal.progress() === 0) reveal.play();
  for (const next of reveals.slice(index + 1)) {
    if (next?.progress() > 0) next.pause(0);
  }
}

function updateChapter() {
  scanPending = false;
  if (targetChapter !== null) return;
  const readingLine = (window.innerHeight + header.offsetHeight) / 2;
  activeChapter = Math.max(0, chapters.findLastIndex((chapter) =>
    chapter.getBoundingClientRect().top <= readingLine,
  ));
  revealChapter(activeChapter);
}

function requestChapterScan() {
  if (scanPending || targetChapter !== null) return;
  scanPending = true;
  window.requestAnimationFrame(updateChapter);
}

function moveToChapter(index, recordHistory = true) {
  const chapter = chapters[index];
  if (!chapter || targetChapter === index) return;
  scrollAnimation?.kill();

  if (recordHistory && location.hash !== `#page${index + 1}`) {
    history.pushState(null, "", `#page${index + 1}`);
  }

  const destination = chapterOffset(chapter);
  targetChapter = index;

  function complete() {
    activeChapter = index;
    targetChapter = null;
    revealChapter(index);
  }

  if (reducedMotion.matches || !gsap || Math.abs(window.scrollY - destination) < 2) {
    window.scrollTo(0, destination);
    complete();
    return;
  }

  const position = { y: window.scrollY };
  scrollAnimation = gsap.to(position, {
    y: destination,
    duration: panelDuration,
    ease: "power2.inOut",
    onUpdate: () => window.scrollTo(0, position.y),
    onComplete: complete,
  });
}

function goToHash() {
  if (!location.hash) {
    moveToChapter(0, false);
    return;
  }
  const hash = location.hash.slice(1);
  const numbered = /^page([1-9])$/.exec(hash);
  const index = numbered
    ? Number(numbered[1]) - 1
    : chapters.findIndex((chapter) => chapter.id === hash);
  if (index >= 0) moveToChapter(index, false);
}

function canStep(direction) {
  if (!fullPageLayout.matches || !chapters[activeChapter + direction]) return false;
  const viewport = window.innerHeight - header.offsetHeight;
  const chapter = chapters[activeChapter];
  if (chapter.offsetHeight > viewport + 8) {
    const bounds = chapter.getBoundingClientRect();
    if (direction > 0 && bounds.bottom > window.innerHeight + 4) return false;
    if (direction < 0 && bounds.top < header.offsetHeight - 4) return false;
  }
  return true;
}

function handleWheel(event) {
  if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY) || !event.deltaY) return;
  const direction = Math.sign(event.deltaY);
  if (!canStep(direction)) return;

  const now = performance.now();
  if (now - lastWheelAt > 180 || direction !== wheelDirection) {
    wheelTotal = 0;
    wheelUsed = false;
  }
  lastWheelAt = now;
  wheelDirection = direction;
  event.preventDefault();
  if (targetChapter !== null || wheelUsed) return;

  const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1;
  wheelTotal += Math.abs(event.deltaY) * unit;
  if (wheelTotal < 24) return;

  wheelUsed = true;
  moveToChapter(activeChapter + direction);
}

function handleNavigationKey(event) {
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey ||
      event.target.closest("input, select, textarea, [contenteditable]")) return;
  if (event.code === "Space" && event.target.closest("a, button")) return;
  const directions = { ArrowUp: -1, ArrowDown: 1, PageUp: -1, PageDown: 1 };
  const direction = event.code === "Space" ? (event.shiftKey ? -1 : 1) : directions[event.key];
  if (!direction || !canStep(direction)) return;

  event.preventDefault();
  if (targetChapter === null) moveToChapter(activeChapter + direction);
}

function prepareReveals() {
  const duration = 1.2;
  const ease = "power2.out";
  const stageReveal = () => gsap.timeline({ paused: true, defaults: { duration, ease } });
  const fade = (timeline, targets, delay, stagger = 0) =>
    timeline.fromTo(targets, { opacity: 0 }, { opacity: 1, stagger }, delay);
  const stages = [];

  stages[0] = stageReveal();
  fade(stages[0], ".brand-intro-logo", 0.6);

  stages[1] = stageReveal();
  stages[1]
    .fromTo("#brand-origin .brand-half:first-child .brand-stage-image",
      { xPercent: -100 }, { xPercent: 0, duration: 0.85, ease: "power2.inOut" }, 0)
    .fromTo("#brand-origin .brand-half:last-child .brand-stage-image",
      { xPercent: 100 }, { xPercent: 0, duration: 0.85, ease: "power2.inOut" }, 0)
    .fromTo("#brand-origin .brand-half > p, #brand-origin .brand-stage-label",
      { opacity: 0 }, { opacity: 1, duration: 0.5 }, ">");

  stages[2] = stageReveal();
  stages[2]
    .fromTo("#absorption-ecosystem .brand-half:first-child .brand-stage-image",
      { clipPath: "inset(0 0% 0 100%)" }, { clipPath: "inset(0 0% 0 0%)" }, 0)
    .fromTo("#absorption-ecosystem .brand-half:last-child .brand-stage-image",
      { clipPath: "inset(0 100% 0 0%)" }, { clipPath: "inset(0 0% 0 0%)" }, 0);
  fade(stages[2], "#absorption-ecosystem .brand-process-list li:nth-child(1)", 1.4);
  fade(stages[2], "#absorption-ecosystem .brand-process-list li:nth-child(2)", 1.9);
  fade(stages[2], "#absorption-ecosystem .brand-process-list li:nth-child(3)", 2.4);

  stages[3] = stageReveal();
  stages[3].fromTo("#brand-definition .brand-stage-copy",
    { opacity: 0 }, { opacity: 1, duration: 0.5 }, 0);

  stages[4] = stageReveal();
  stages[4].fromTo("#absorption-design .brand-stage-image", { scale: 1.08 }, { scale: 1 }, 0.4);

  stages[5] = stageReveal();
  stages[5].fromTo("#active-system .brand-stage-image", { scale: 1.08 }, { scale: 1 }, 0.4);

  stages[6] = stageReveal();
  const valuesStage = chapters[6];
  const valuesTitle = valuesStage.querySelector(".brand-values > div");
  const valuesList = valuesStage.querySelector(".brand-value-list");
  stages[6]
    .fromTo(valuesTitle, {
      x: () => (valuesStage.clientWidth - valuesTitle.offsetWidth) / 2 - valuesTitle.offsetLeft,
    }, { x: 0, duration: 0.62, ease: "power2.inOut" }, 0.32)
    .fromTo(valuesList, { opacity: 0 }, { opacity: 1, duration: 0.78 }, 0.94);

  stages[7] = stageReveal();
  stages[7].fromTo(".brand-product-lines > li", { opacity: 0, y: "2.5rem" }, {
    opacity: 1, y: 0, duration: 0.45, stagger: 0.46,
  }, 0.2);

  return stages;
}

if (gsap) {
  gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
    reveals = prepareReveals();
    updateChapter();
    return () => { reveals = []; };
  });
}

const brandPage = document.querySelector(".brand-page");
brandPage.addEventListener("dragstart", (event) => event.preventDefault());
brandPage.addEventListener("pointerdown", (event) => {
  if (event.pointerType !== "mouse" || event.button !== 0 || event.target.closest("button, a")) return;
  dragStart = { x: event.clientX, y: event.clientY };
});
window.addEventListener("pointerup", (event) => {
  if (!dragStart) return;
  const x = event.clientX - dragStart.x;
  const y = event.clientY - dragStart.y;
  dragStart = null;
  if (window.getSelection()?.toString() || Math.abs(y) < 64 || Math.abs(y) <= Math.abs(x)) return;
  const direction = -Math.sign(y);
  if (targetChapter === null && canStep(direction)) moveToChapter(activeChapter + direction);
});
window.addEventListener("pointercancel", () => { dragStart = null; });
window.addEventListener("wheel", handleWheel, { passive: false });
window.addEventListener("keydown", handleNavigationKey);
window.addEventListener("scroll", requestChapterScan, { passive: true });
window.addEventListener("resize", requestChapterScan);
window.addEventListener("popstate", goToHash);
window.addEventListener("hashchange", goToHash);
reducedMotion.addEventListener("change", () => {
  if (targetChapter === null) return;
  const destination = targetChapter;
  targetChapter = null;
  moveToChapter(destination, false);
});
if (location.hash) goToHash();
else updateChapter();
