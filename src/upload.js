import { model } from "./model";
import * as Pictures from "./pictures.js";

const fileInput = document.querySelector("#file-input");

export function init() {
  fileInput.addEventListener("change", (e) => {
    model.send({ type: "upload", data: e.target.files });
  });

  document.addEventListener("drop", (e) => {
    e.preventDefault();
    document.body.classList.remove("dragover");
    // console.log(e.dataTransfer.items);

    // For files dragged from the OS
    let files = [];
    for (const item of e.dataTransfer.items) {
      if (
        item.kind === "file" &&
        (item.type.startsWith("image/") || item.type === "text/csv")
      ) {
        files.push(item.getAsFile());
      }
    }
    if (files.length < 1) return;
    model.send({ type: "upload", data: files });
  });

  document.addEventListener("dragover", (e) => {
    e.preventDefault();
    if (![...e.dataTransfer.items].some((item) => item.kind === "file")) return;
    document.body.classList.add("dragover");
    e.dataTransfer.dropEffect = "copy";
  });
  document.addEventListener("dragleave", (e) => {
    e.preventDefault();
    document.body.classList.remove("dragover");
  });
}

export function handleImageDrop(e) {
  const targetSlide = e.currentTarget;
  // console.log(e);
  // For images dragged from the page
  const uriList = [...e.dataTransfer.items].find(
    (item) => item.type === "text/uri-list",
  );
  if (uriList) {
    e.stopPropagation();
    uriList.getAsString((blobString) => {
      const imgElement = document.querySelector(
        `#picture-picker img[src="${blobString}"]`,
      );
      Pictures.setImageInActive(imgElement, targetSlide);
    });
  }
}
