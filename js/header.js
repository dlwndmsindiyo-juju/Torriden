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
