import { model } from "./model";

const fileinput = document.querySelector("#fileinput");

fileinput.addEventListener("change", (e) => console.log(e.target.value));
