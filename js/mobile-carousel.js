const mobileCarouselMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const mobileCarouselArrow = new URL("../images/icons/store-chevron-right.svg", document.currentScript.src).href;
const mobileCarouselLists = document.querySelectorAll(
  ".product-list, .about-list, .office-gallery, .benefit-list, .brand-value-list",
);

mobileCarouselLists.forEach((list, index) => {
  const items = [...list.children];
  if (items.length !== 3) return;

  list.id ||= `mobile-carousel-${index + 1}`;
  list.setAttribute("data-mobile-carousel", "");
  const controls = document.createElement("div");
  controls.className = "mobile-carousel-controls";
  controls.setAttribute("role", "group");
  const title = list.closest("section")?.querySelector("h2")?.textContent.trim();
  controls.setAttribute("aria-label", title ? `${title} 슬라이드` : "슬라이드");

  function offsets() {
    const maxScroll = Math.max(0, list.scrollWidth - list.clientWidth);
    return items.map((item) => Math.min(item.offsetLeft - items[0].offsetLeft, maxScroll));
  }

  const buttons = [-1, 1].map((direction) => {
    const button = document.createElement("button");
    button.type = "button";
    const arrow = document.createElement("img");
    arrow.src = mobileCarouselArrow;
    arrow.alt = "";
    button.append(arrow);
    button.setAttribute("aria-label", direction < 0 ? "이전 슬라이드" : "다음 슬라이드");
    button.setAttribute("aria-controls", list.id);
    button.addEventListener("click", () => {
      if (button.getAttribute("aria-disabled") === "true") return;
      const positions = offsets();
      const current = positions.reduce((nearest, position, itemIndex) =>
        Math.abs(position - list.scrollLeft) < Math.abs(positions[nearest] - list.scrollLeft)
          ? itemIndex : nearest, 0);
      const target = Math.min(Math.max(current + direction, 0), positions.length - 1);
      list.scrollTo({
        left: positions[target],
        behavior: mobileCarouselMotion.matches ? "instant" : "smooth",
      });
    });
    controls.append(button);
    return button;
  });

  function updateControls() {
    buttons[0].setAttribute("aria-disabled", String(list.scrollLeft <= 1));
    buttons[1].setAttribute("aria-disabled", String(
      list.scrollLeft >= list.scrollWidth - list.clientWidth - 1,
    ));
  }

  list.after(controls);
  list.addEventListener("scroll", updateControls, { passive: true });
  new ResizeObserver(updateControls).observe(list);
  updateControls();
});
