import { extractColors } from "extract-colors";
import * as Paging from "./paging.js";
import * as Upload from "./upload.js";
import * as Pictures from "./pictures.js";

const container = document.querySelector("#slides");
const overview = document.querySelector("#overview");
const initialOverview = overview.innerHTML;
const details = document.querySelector("#details");

const overviewTemplate = overview.querySelector("#overview-template");
const detailTemplate = details.querySelector("#detail-template");

export function makeOverview(schedule) {
  overview.innerHTML = initialOverview;
  if (schedule.length < 1) return;
  let pageCount = 1;
  const now = new Date();

  let thisMonth =
    new Date(`${schedule[0].get("date")}`) ??
    new Date(`${schedule[0].get("date")} ${now.getFullYear()}`);
  thisMonth =
    thisMonth.toLocaleDateString("en-US", { month: "long" }) ?? "This Month’s";

  const slideTemplate = document.importNode(overviewTemplate.content, true);
  overview.append(slideTemplate);

  let slide = overview.lastElementChild;
  fillOverviewSlide(slide, schedule, pageCount);

  let offset = Paging.splitOverview(slide);
  // console.log(offset);

  while (offset !== null) {
    pageCount += 1;
    // console.log("in paging loop with offset", offset);
    slide = slide.cloneNode(true);
    schedule = schedule.slice(offset);
    // console.log(fillOverviewSlide(slide, schedule));
    overview.append(slide);
    fillOverviewSlide(slide, schedule, pageCount);

    offset = Paging.splitOverview(slide);
  }

  overview.querySelectorAll(".slide hgroup aside").forEach((aside) => {
    aside.innerText += `/${pageCount}`;
  });

  function fillOverviewSlide(slideElement, schedule, pageCount) {
    const listItems = schedule.map((entry) => {
      // Guard
      if (!entry.get("title") && !entry.get("subtitle")) return "";

      // Date Logic
      let entryDate = new Date(`${entry.get("date")}`);
      if (!entryDate.valueOf()) {
        entryDate = new Date(`${entry.get("date")} ${now.getFullYear()}`);
        if (entryDate.getMonth() < now.getMonth()) {
          entryDate = new Date(`${entry.get("date")} ${now.getFullYear() + 1}`);
        }
      }
      // console.log(entryDate);

      // Form the <li>
      const li = document.createElement("li");
      // console.log(li);
      li.innerHTML =
        "<h2>title</h2><time><span>date</span><span>time</span></time>";
      // console.log(li);

      // "Title: Subtitle"
      li.querySelector("h2").innerText = [
        entry.get("title"),
        entry.get("subtitle"),
      ]
        .filter((x) => !!x)
        .join(": ");
      // li.querySelector("h2").innerHTML = li
      //   .querySelector("h2")
      //   .innerHTML.replace(": ", ":<br> ");

      // "Thursday, October 1"
      li.querySelectorAll("time span")[0].innerText =
        entryDate.toLocaleDateString("en-US", {
          weekday: "long",
          month: "long",
          day: "numeric",
        });

      // "7 PM - 9 PM"
      li.querySelectorAll("time span")[1].innerText =
        `${timeFormat(entry.get("startTime"))} - ${timeFormat(entry.get("endTime"))}`;

      // console.log(li);
      return li;
    });

    slideElement.querySelector("ul").replaceChildren(...listItems);
    slideElement.querySelector("h1").innerText = `${thisMonth} Happenings`;
    slideElement.querySelector("aside").innerText = pageCount;
    slideElement.setAttribute("id", `overview-${pageCount}`);

    return undefined;
  }
}

export function makeDetail(entry, i) {
  try {
    // Guard
    if (!entry.get("title") && !entry.get("subtitle")) return;

    // Make element
    const now = new Date();
    const slide = document.importNode(detailTemplate.content, true);

    // console.log("slide:", slide, entry);

    // Date Logic
    let entryDate = new Date(`${entry.get("date")}`);
    if (!entryDate.valueOf()) {
      entryDate = new Date(`${entry.get("date")} ${now.getFullYear()}`);
      if (entryDate.getMonth() < now.getMonth()) {
        entryDate = new Date(`${entry.get("date")} ${now.getFullYear() + 1}`);
      }
    }

    // "Title: Subtitle"
    const fullTitle = [entry.get("title"), entry.get("subtitle")]
      .filter((x) => !!x)
      .join(": ");

    slide.querySelector("h1").innerText = fullTitle;

    // Image
    slide.querySelector("img").src = entry.get("illustration") ?? "";

    // "Thursday, October 1"
    slide.querySelectorAll("time span")[0].innerText =
      entryDate.toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
      });

    // "7 PM - 9 PM"
    slide.querySelectorAll("time span")[1].innerText =
      `${timeFormat(entry.get("startTime"))} - ${timeFormat(entry.get("endTime"))}`;

    // Description
    slide.querySelector("section").innerText = entry.get("description");

    // Append
    details.append(slide);

    // ID
    details.lastElementChild.setAttribute("id", `detail-${i + 1}`);
    details.lastElementChild.setAttribute("i", i);
    details.lastElementChild.style.setProperty(
      "--background",
      entry.get("color") ?? "",
    );
    if (entry.get("colorIsLight")) {
      details.lastElementChild.classList.add("light");
    }
    // Listen for Drop
    details.lastElementChild.addEventListener("drop", Upload.handleImageDrop);
    // console.log("added listeneer to", details.lastElementChild);
  } catch (err) {
    console.error(err.message);
  }
}

const picturePicker = document.querySelector("#picture-picker");

export function makePictures(images) {
  picturePicker.innerHTML = "";
  for (const [name, url] of images) {
    const li = document.createElement("li");
    const img = document.createElement("img");
    img.setAttribute("src", url);
    img.setAttribute("alt", name);
    li.append(img);
    extractColors(url).then((colors) => {
      const options = document.createElement("div");
      colors.unshift({ hex: "#482d22" });
      options.append(
        ...colors.map((color) => {
          const button = document.createElement("input");
          button.setAttribute("type", "button");
          button.setAttribute("value", color.hex);
          button.style.background = color.hex;
          if (color.lightness > 0.5) button.setAttribute("light", "true");
          return button;
        }),
      );
      li.append(options);
    });
    picturePicker.append(li);
  }

  Pictures.listenPicturePicker();
}

function timeFormat(string) {
  return string
    .toUpperCase()
    .replace(/(\d)([A-Z])/, (_, d, az) => `${d} ${az}`);
}
