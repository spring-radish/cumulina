const observer = new IntersectionObserver(setActive, {
  threshold: 1,
  root: document.querySelector("main"),
  rootMargin: "0px",
});

export function listenForActiveSlide() {
  // observer.disconnect();

  document
    .querySelectorAll(".slide")
    .forEach((slide) => observer.observe(slide));
}

function setActive(entries) {
  document
    .querySelectorAll(".slide")
    .forEach((slide) => slide.classList.remove("active"));

  for (const entry of entries) {
    console.log(entry.intersectionRatio, entry.target);
    if (entry.intersectionRatio === 1) entry.target.classList.add("active");
  }
}
