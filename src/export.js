import html2canvas from "html2canvas";
import JSZip from "jszip";
import { model } from "./model";

export function downloadAll() {
  const zip = new JSZip();

  Promise.all(
    [...document.querySelectorAll(".slide")].map((slide) => {
      slide.classList.add("capturing");
      return html2canvas(slide, {
        // width: 1080,
        // height: 1350,
        scale: 1,
      })
        .then((canvas) => {
          slide.classList.remove("capturing");
          console.log(canvas);
          return new Promise((resolve) => canvas.toBlob(resolve));
        })
        .then((blob) => {
          console.log(blob.type);
          zip.file(`${slide.getAttribute("id")}.png`, blob);
        });
    }),
  ).then(() => {
    zip.generateAsync({ type: "blob" }).then((blob) => {
      const a = document.querySelector("#download-link");
      a.setAttribute("download", true);
      a.setAttribute("href", URL.createObjectURL(blob));
      // console.log(URL.createObjectURL(blob));
      document.body.append(a);
      a.click();
      model.send({ type: "return" });
    });
  });
}
