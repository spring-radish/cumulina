export function listenPicturePicker() {
  const picturePicker = document.querySelector("#picture-picker");

  picturePicker.querySelectorAll("li").forEach((li) => {
    li.addEventListener("click", (e) =>
      setImageInActive(
        e.currentTarget.querySelector("img"),
        document.querySelector(".slide.active"),
      ),
    );
  });

  picturePicker.addEventListener("click", setColorInActive);
}

export function setImageInActive(pickedImage, targetSlide) {
  const activeSlideImg = targetSlide.querySelector("img");
  if (!activeSlideImg) return;

  const imageUrl = pickedImage.getAttribute("src");
  const imageAlt = pickedImage.getAttribute("alt");

  activeSlideImg.setAttribute("src", imageUrl);
  activeSlideImg.setAttribute("alt", imageAlt);

  document
    .querySelectorAll("#picture-picker img")
    .forEach((img) => img.classList.remove("active-image"));

  pickedImage.classList.add("active-image");
}

function setColorInActive(e) {
  e.preventDefault();
  const pickedColor = e.target.value;
  const activeSlide = document.querySelector(".slide.active");
  // console.log(pickedColor, activeSlide);
  if (!activeSlide || !pickedColor) return;

  activeSlide.style.setProperty("--background", pickedColor);
  if (e.target.getAttribute("light")) {
    activeSlide.classList.add("light");
  } else {
    activeSlide.classList.remove("light");
  }
}
