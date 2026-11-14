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

  document
    .querySelectorAll("#picture-picker img")
    .forEach((img) => img.classList.remove("active-image"));

  for (const entry of entries) {
    // console.log(entry.intersectionRatio, entry.target);
    if (entry.intersectionRatio < 1) continue;
    entry.target.classList.add("active");

    const imgSrc = entry.target.querySelector("img")?.getAttribute("src");
    if (!imgSrc) continue;

    const activeImg = document.querySelector(
      `#picture-picker img[src="${imgSrc}"]`,
    );

    activeImg.classList.add("active-image");
  }
}
