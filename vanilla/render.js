import * as Paging from "./paging.js";

const container = document.querySelector("#slides");
const overview = document.querySelector("#overview");
const details = document.querySelector("#details");

export function makeOverview(schedule) {
  let pageCount = 1;
  const now = new Date();
  let slideContainer = document.querySelector("#overview .slide");
  let thisMonth =
    new Date(
      `${schedule[0].get("date")} ${now.getFullYear()}`,
    ).toLocaleDateString("en-US", { month: "long" }) ?? "This Month’s";

  fillOverviewSlide(slideContainer, schedule, pageCount);

  let offset = Paging.splitOverview(slideContainer);
  console.log(offset);
  try {
    while (offset !== null) {
      pageCount += 1;
      // console.log("in paging loop with offset", offset);
      slideContainer = slideContainer.cloneNode(true);
      schedule = schedule.slice(offset);
      // console.log(fillOverviewSlide(slideContainer, schedule));
      overview.append(slideContainer);
      fillOverviewSlide(slideContainer, schedule, pageCount);

      offset = Paging.splitOverview(slideContainer);
    }
  } catch (err) {
    console.error(err.message);
  }
  overview
    .querySelectorAll(".slide hgroup aside")
    .forEach((aside) => (aside.innerText += `/${pageCount}`));

  function fillOverviewSlide(slideElement, schedule, pageCount) {
    const listItems = schedule.map((entry) => {
      // Guard
      if (!entry.get("title") && !entry.get("subtitle")) return "";

      // Date Logic
      let entryDate = new Date(`${entry.get("date")} ${now.getFullYear()}`);
      if (entryDate.getMonth() < now.getMonth()) {
        entryDate = new Date(`${entry.get("date")} ${now.getFullYear() + 1}`);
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

    return undefined;
  }
}

function makeDetail(event) {}

function slideify(container) {}

function timeFormat(string) {
  return string
    .toUpperCase()
    .replace(/(\d)([A-Z])/, (_, d, az) => `${d} ${az}`);
}
