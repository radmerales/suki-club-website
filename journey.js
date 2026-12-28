const carousel = document.querySelector("[data-carousel]");

if (carousel) {
  const track = carousel.querySelector("[data-carousel-track]");
  const slides = Array.from(track.children);
  const prevButton = document.querySelector("[data-carousel-prev]");
  const nextButton = document.querySelector("[data-carousel-next]");
  const dotsContainer = document.querySelector("[data-carousel-dots]");
  const count = document.querySelector("[data-carousel-count]");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const lastIndex = slides.length - 1;
  let activeIndex = 0;
  let settleTimer = null;

  const dots = slides.map((slide, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "carousel-dot";
    const label =
      (slide.getAttribute("aria-label") || "").replace(/^\d+\s+of\s+\d+:\s*/, "") ||
      `Step ${index + 1}`;
    button.setAttribute("aria-label", `Go to step ${index + 1}: ${label}`);
    button.addEventListener("click", () => goTo(index));
    dotsContainer.appendChild(button);
    return button;
  });

  function clamp(index) {
    return Math.max(0, Math.min(lastIndex, index));
  }

  function updateUi(index) {
    activeIndex = index;
    dots.forEach((dot, i) => {
      dot.setAttribute("aria-current", i === index ? "true" : "false");
    });
    prevButton.disabled = index === 0;
    nextButton.disabled = index === lastIndex;
    count.textContent = `Step ${index + 1} of ${slides.length}`;
  }

  function scrollToSlide(index, behavior) {
    track.scrollTo({ left: slides[index].offsetLeft, behavior });
  }

  function goTo(index) {
    const target = clamp(index);
    // Update immediately so rapid clicks accumulate instead of repeating a step.
    window.clearTimeout(settleTimer);
    updateUi(target);
    scrollToSlide(target, reduceMotion.matches ? "auto" : "smooth");
  }

  function syncFromScroll() {
    let closest = 0;
    let smallestDistance = Infinity;
    slides.forEach((slide, index) => {
      const distance = Math.abs(slide.offsetLeft - track.scrollLeft);
      if (distance < smallestDistance) {
        smallestDistance = distance;
        closest = index;
      }
    });
    if (closest !== activeIndex) {
      updateUi(closest);
    }
  }

  prevButton.addEventListener("click", () => goTo(activeIndex - 1));
  nextButton.addEventListener("click", () => goTo(activeIndex + 1));

  const journey = carousel.closest(".journey") || carousel;
  journey.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goTo(activeIndex - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      goTo(activeIndex + 1);
    }
  });

  // Sync after manual swipes/wheel scrolling. Waiting for motion to settle
  // avoids flickering through intermediate steps during programmatic scrolls.
  function handleScroll() {
    window.clearTimeout(settleTimer);
    settleTimer = window.setTimeout(syncFromScroll, 150);
  }
  track.addEventListener("scroll", handleScroll, { passive: true });

  window.addEventListener("resize", () => {
    scrollToSlide(activeIndex, "auto");
  });

  updateUi(0);
}
