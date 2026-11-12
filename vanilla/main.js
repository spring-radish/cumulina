import { model } from "./model";
import "/styles/styles.css";

const init = () => {
  // model.send("test");
  console.log("currentState", model.machine.current);

  const fileinput = document.querySelector("#fileinput");

  fileinput.addEventListener("change", (e) => {
    model.send({ type: "upload", data: e.target.files });
  });
};

init();
