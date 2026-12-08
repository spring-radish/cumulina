import { model } from "./model";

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

  picturePicker.addEventListener("click", (e) => {
    // e.preventDefault();
    setColorInActive(
      e.target.value,
      document.querySelector(".slide.active"),
      e.target.getAttribute("light"),
    );
  });
}

export function setImageInActive(pickedImage, targetSlide) {
  const activeSlideImg = targetSlide.querySelector("img");
  if (!activeSlideImg) return;

  // console.log(Number(targetSlide.getAttribute("i")));
  model.send({
    type: "illustrate",
    target: Number(targetSlide.getAttribute("i")),
    image: pickedImage.getAttribute("src"),
  });

  const imageUrl = pickedImage.getAttribute("src");
  const imageAlt = pickedImage.getAttribute("alt");

  activeSlideImg.setAttribute("src", imageUrl);
  activeSlideImg.setAttribute("alt", imageAlt);

  document
    .querySelectorAll("#picture-picker img")
    .forEach((img) => img.classList.remove("active-image"));

  pickedImage.classList.add("active-image");
}

function setColorInActive(pickedColor, activeSlide, colorIsLight) {
  // e.preventDefault();
  // const pickedColor = e.target.value;
  // const activeSlide = document.querySelector(".slide.active");
  // console.log(pickedColor, activeSlide);
  if (!activeSlide || !pickedColor) return;

  model.send({
    type: "illustrate",
    target: Number(activeSlide.getAttribute("i")),
    color: pickedColor,
    light: Boolean(colorIsLight),
  });

  activeSlide.style.setProperty("--background", pickedColor);
  if (colorIsLight) {
    activeSlide.classList.add("light");
  } else {
    activeSlide.classList.remove("light");
  }
}
