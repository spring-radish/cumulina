import { model } from "./model";

const fileInput = document.querySelector("#file-input");

export function init() {
  fileInput.addEventListener("change", (e) => {
    model.send({ type: "upload", data: e.target.files });
  });

  document.addEventListener("drop", (e) => {
    e.preventDefault();
    document.body.classList.remove("dragover");
    console.log(e.dataTransfer.items);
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
