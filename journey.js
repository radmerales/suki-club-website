const carousel = document.querySelector("[data-carousel]");

if (carousel) {
  const track = carousel.querySelector("[data-carousel-track]");
  const slides = Array.from(track.children);
  const prevButton = document.querySelector("[data-carousel-prev]");
  const nextButton = document.querySelector("[data-carousel-next]");
  const dotsContainer = document.querySelector("[data-carousel-dots]");
  const count = document.querySelector("[data-carousel-count]");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let activeIndex = 0;

  const dots = slides.map((slide, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "carousel-dot";
    button.setAttribute(
      "aria-label",
      `Go to step ${index + 1}: ${slide.getAttribute("aria-label") || ""}`
    );
    button.addEventListener("click", () => goTo(index));
    dotsContainer.appendChild(button);
    return button;
  });

  function goTo(index) {
    const target = slides[Math.max(0, Math.min(slides.length - 1, index))];
    track.scrollTo({
      left: target.offsetLeft,
      behavior: reduceMotion.matches ? "auto" : "smooth",
    });
  }

  function setActive(index) {
    activeIndex = index;
    dots.forEach((dot, i) => {
      dot.setAttribute("aria-current", i === index ? "true" : "false");
    });
    prevButton.disabled = index === 0;
    nextButton.disabled = index === slides.length - 1;
    count.textContent = `Step ${index + 1} of ${slides.length}`;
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
      setActive(closest);
    }
  }

  prevButton.addEventListener("click", () => goTo(activeIndex - 1));
  nextButton.addEventListener("click", () => goTo(activeIndex + 1));

  carousel.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goTo(activeIndex - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      goTo(activeIndex + 1);
    }
  });

  let ticking = false;
  track.addEventListener(
    "scroll",
    () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        syncFromScroll();
        ticking = false;
      });
    },
    { passive: true }
  );

  window.addEventListener("resize", () => {
    track.scrollTo({ left: slides[activeIndex].offsetLeft, behavior: "auto" });
  });

  setActive(0);
}
