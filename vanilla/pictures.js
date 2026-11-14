export function listenPicturePicker() {
  const picturePicker = document.querySelector("#picture-picker");

  picturePicker
    .querySelectorAll("li")
    .forEach((li) => li.addEventListener("click", setImageInActive));
}

function setImageInActive(e) {
  console.log(e);
  const activeSlideImg = document.querySelector(".slide.active img");
  if (!activeSlideImg) return;

  const imageUrl = e.currentTarget.querySelector("img").getAttribute("src");

  activeSlideImg.setAttribute("src", imageUrl);
}
