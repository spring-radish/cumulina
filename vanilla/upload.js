import { model } from "./model";

const fileInput = document.querySelector("#file-input");

export function init() {
  fileInput.addEventListener("change", (e) => {
    model.send({ type: "upload", data: e.target.files });
  });

  document.addEventListener("drop", (e) => {
    e.preventDefault();
    dragCount = 0;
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
    model.send({ type: "upload", data: files });
  });

  // fileInput.addEventListener("dragover", (e) => {
  //   const fileItems = [...e.dataTransfer.items].filter(
  //     (item) => item.kind === "file",
  //   );
  //   if (fileItems.length > 0) {
  //     e.preventDefault();
  //     if (
  //       fileItems.some(
  //         (item) => item.type.startsWith("image/") || item.type === "text/csv",
  //       )
  //     ) {
  //       e.dataTransfer.dropEffect = "copy";
  //     } else {
  //       e.dataTransfer.dropEffect = "none";
  //     }
  //   }
  // });

  // window.addEventListener("dragover", (e) => {
  //   const fileItems = [...e.dataTransfer.items].filter(
  //     (item) => item.kind === "file",
  //   );
  //   if (fileItems.length > 0) {
  //     e.preventDefault();
  //     if (!fileInput.contains(e.target)) {
  //       e.dataTransfer.dropEffect = "none";
  //     }
  //   }
  // });

  // document.addEventListener("dragover", (e) => {
  //   // if (!inside) return;
  //   // inside = false;
  //   // e.stopImmediatePropagation();
  //   document.body.classList.add("dragover");
  //   console.log("dragover");
  //   e.dataTransfer.dropEffect = "copy";
  //   e.preventDefault();
  // });
  // document.addEventListener("dragleave", (e) => {
  //   // if (!inside) return;
  //   // inside = false;
  //   // e.stopImmediatePropagation();
  //   document.body.classList.remove("dragover");
  //   console.log("dragleave");
  // });

  let dragCount = 0;
  document.addEventListener("dragover", (e) => {
    e.preventDefault();
    // dragCount += 1;
    // console.log("dragover");
    // if (dragCount > 1) return;
    document.body.classList.add("dragover");
    e.dataTransfer.dropEffect = "copy";
  });
  document.addEventListener("dragleave", (e) => {
    e.preventDefault();
    // dragCount -= 1;
    console.log("dragleave");
    // if (dragCount !== 0) return;
    // dragCount = 0;
    // if (!inside) return;
    // inside = false;
    // e.stopImmediatePropagation();
    document.body.classList.remove("dragover");
  });
}
