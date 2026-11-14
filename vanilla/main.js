import { model } from "./model";
import * as Upload from "./upload";
import "/styles/styles.css";

const init = () => {
  Upload.init();

  document.querySelector("#export-button").addEventListener("click", (e) => {
    e.preventDefault();
    // if (model.machine.current === "exporting") return;
    document.body.setAttribute("robot-state", "exporting");
    setTimeout(() => model.send({ type: "export" }), 500);
  });
};

init();
