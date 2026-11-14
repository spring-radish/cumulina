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
  const centralEntry = entries
    .sort(
      (entryA, entryB) => entryB.intersectionRatio - entryA.intersectionRatio,
    )
    .at(0);

  if (centralEntry.intersectionRatio < 1) return;

  document
    .querySelectorAll(".slide")
    .forEach((slide) => slide.classList.remove("active"));

  document
    .querySelectorAll("#picture-picker img")
    .forEach((img) => img.classList.remove("active-image"));

  centralEntry.target.classList.add("active");

  const imgSrc = centralEntry.target.querySelector("img")?.getAttribute("src");
  if (!imgSrc) return;

  const activeImg = document.querySelector(
    `#picture-picker img[src="${imgSrc}"]`,
  );

  activeImg.classList.add("active-image");
}
