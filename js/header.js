const mobileHeader = document.querySelector("header");
const mobileNavigation = mobileHeader.querySelector("nav");
const mobileMenuQuery = window.matchMedia("(max-width: 760px)");
const mobileMenuButton = document.createElement("button");

mobileNavigation.id ||= "site-navigation";
mobileMenuButton.type = "button";
mobileMenuButton.className = "mobile-menu-toggle";
mobileMenuButton.setAttribute("aria-controls", mobileNavigation.id);
const mobileMenuIcon = document.createElement("img");
mobileMenuIcon.src = new URL("../images/icons/charm-menu-hamburger.svg", document.currentScript.src).href;
mobileMenuIcon.alt = "";
mobileMenuButton.append(mobileMenuIcon);
mobileNavigation.before(mobileMenuButton);
mobileHeader.classList.add("has-mobile-menu");

function setMobileMenu(open) {
  open = mobileMenuQuery.matches && open;
  mobileHeader.classList.toggle("mobile-menu-open", open);
  mobileMenuButton.setAttribute("aria-expanded", String(open));
  mobileMenuButton.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
  mobileNavigation.inert = mobileMenuQuery.matches && !open;
}

mobileMenuButton.addEventListener("click", () => {
  setMobileMenu(!mobileHeader.classList.contains("mobile-menu-open"));
});
document.addEventListener("click", (event) => {
  if (mobileHeader.classList.contains("mobile-menu-open") &&
      !mobileNavigation.contains(event.target) && !mobileMenuButton.contains(event.target)) {
    setMobileMenu(false);
  }
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && mobileHeader.classList.contains("mobile-menu-open")) {
    setMobileMenu(false);
    mobileMenuButton.focus();
  }
});
mobileHeader.addEventListener("focusout", (event) => {
  if (event.relatedTarget && !mobileHeader.contains(event.relatedTarget)) setMobileMenu(false);
});
mobileMenuQuery.addEventListener("change", () => setMobileMenu(false));
setMobileMenu(false);

const backToTopButton = document.createElement("button");
const pageContent = document.querySelector("main");
const backToTopTrack = document.createElement("div");
backToTopTrack.className = "back-to-top-track";
pageContent.classList.add("has-back-to-top");
const backToTopIcon = document.createElement("img");
backToTopIcon.src = new URL("../images/icons/align-to-top.svg", document.currentScript.src).href;
backToTopIcon.alt = "";
backToTopButton.type = "button";
backToTopButton.className = "back-to-top";
backToTopButton.setAttribute("aria-label", "페이지 맨 위로");
backToTopButton.append(backToTopIcon);
backToTopTrack.append(backToTopButton);
pageContent.append(backToTopTrack);

function updateBackToTop() {
  backToTopButton.hidden = window.scrollY < window.innerHeight;
}

backToTopButton.addEventListener("click", () => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  (mobileHeader.querySelector("a") ?? mobileMenuButton).focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: reduceMotion ? "instant" : "smooth" });
});
window.addEventListener("scroll", updateBackToTop, { passive: true });
window.addEventListener("resize", updateBackToTop);
updateBackToTop();
