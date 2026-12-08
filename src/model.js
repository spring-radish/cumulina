import * as Robot from "robot3";
import * as Messaging from "./messaging.js";
import * as Papa from "papaparse";
import * as Render from "./render.js";
import * as Intersection from "./intersection.js";
import * as Export from "./export.js";
import { extractColors } from "extract-colors/lib/worker-wrapper";

const machine = Robot.createMachine(
  /**
   * ===== States =====
   */
  {
    ready: Robot.state(
      Robot.transition("upload", "parsing", Robot.reduce(setFileList)),
    ),
    parsing: Robot.invoke(
      parseUploads,
      Robot.transition("done", "populated", Robot.action(renderDocument)),
      Robot.transition("error", "ready"),
    ),
    populated: Robot.state(
      // Robot.action(renderDocument),
      Robot.transition(
        "edit",
        "populated",
        Robot.reduce(updateSchedule),
        Robot.action(renderDocument),
      ),
      // Robot.transition(
      //   "reset",
      //   "populated",
      //   Robot.reduce(resetSchedule),
      //   Robot.action(renderDocument),
      // ),
      Robot.transition(
        "illustrate",
        "populated",
        Robot.reduce(setIllustration),
        // Robot.action(renderDocument),
      ),
      Robot.transition("upload", "parsing", Robot.reduce(setFileList)),
      Robot.transition(
        "export",
        "exporting",
        // Robot.guard(isComplete)
      ),
      // Robot.transition("export", "confirmation"),
    ),
    // confirmation: Robot.state(
    //   Robot.transition("confirm", "exporting"),
    //   Robot.transition("cancel", "populated"),
    // ),
    exporting: Robot.state(
      Robot.action(exportImages),
      Robot.transition("return", "populated"),
    ),
  },

  /**
   * ===== Context =====
   */
  () => ({
    fileList: [],
    // originalSchedule: [],
    currentSchedule: [],
    images: new Map(),
    // missingFields: [],
  }),
);

export const model = Robot.interpret(machine, () => {
  // console.log("currently", model.machine.current, "with", model.context);
  document.body.setAttribute("robot-state", model.machine.current);
});

/**
 * ===== Actions =====
 */

function schema(fields) {
  // console.log(data);
  // console.log(fields);
  const title = fields.find(
    (s) =>
      s.toLowerCase().includes("title") ||
      s.toLowerCase().includes("name") ||
      s.toLowerCase().includes("series"),
  );
  const subtitle = fields.find((s) => s.toLowerCase().includes("subtitle"));
  const date = fields.find(
    (s) => s.toLowerCase().includes("date") || s.toLowerCase().includes("day"),
  );
  const startTime = fields.find(
    (s) =>
      s.toLowerCase().includes("time") &&
      (s.toLowerCase().includes("start") || s.toLowerCase().includes("begin")),
  );
  const endTime = fields.find(
    (s) =>
      s.toLowerCase().includes("time") &&
      (s.toLowerCase().includes("end") || s.toLowerCase().includes("close")),
  );
  const description = fields.find(
    (s) =>
      s.toLowerCase().includes("descrip") ||
      s.toLowerCase().includes("summary") ||
      s.toLowerCase().includes("about") ||
      s.toLowerCase().includes("info") ||
      s.toLowerCase().includes("details"),
  );
  // Currying
  return (data) =>
    new Map([
      ["title", data[title]],
      ["subtitle", data[subtitle]],
      ["date", data[date]],
      ["startTime", data[startTime]],
      ["endTime", data[endTime]],
      ["description", data[description]],
    ]);
}

const filesUploaded = document.querySelector("#input ul");
function fileItem(file) {
  const li = document.createElement("li");
  li.innerText = file.name;
  return li;
}

function parseUploads(ctx) {
  return new Promise(async (resolve, reject) => {
    // console.log("parsing", ctx.fileList);
    for (const file of ctx.fileList) {
      // console.log(file);
      if (file.type === "text/csv") {
        const now = new Date();
        const text = await file.text();
        const parsed = Papa.parse(text, {
          header: true,
          complete: (results) => {
            const entries = results.data
              .map(schema(results.meta.fields))
              .filter(hasTitle)
              .toSorted((a, b) => {
                const timestamp = (entry) =>
                  Date.parse(entry.get("date")) ||
                  Date.parse(`${entry.get("date")} ${now.getFullYear()}`);
                return timestamp(a) - timestamp(b);
              });
            // ctx.originalSchedule = merge(ctx.originalSchedule, entries);
            ctx.currentSchedule = entries;
            document.body.classList.add("has-schedule");
            document.querySelector("#instructions").open = false;
          },
          error: (err) => {
            window.alert(
              `The parser hit an error in the CSV:\n ${err.message}`,
            );
          },
        });
        filesUploaded.append(fileItem(file));
        filesUploaded.classList.remove("hidden");
      } else if (file.type.startsWith("image/")) {
        const url = URL.createObjectURL(file);
        ctx.images.set(`${file.name}`, url);
        filesUploaded.append(fileItem(file.name));
        filesUploaded.classList.remove("hidden");
      } else {
        Messaging.alert(`The file ${file.name} looks like a ${file.type}.`);
      }
    }
    resolve({ ...ctx, fileList: [] });
  });
}

function merge(schedule, newEntries) {
  for (const entryA of newEntries) {
    if (
      schedule.some(
        (entryB) =>
          entryA.get("title") === entryB.get("title") &&
          entryA.get("subtitle") === entryB.get("subtitle"),
      )
    )
      continue;

    schedule.push(entryA);
  }

  schedule.sort((a, b) =>
    a.get("date").localeCompare(b.get("date"), "en", {
      numeric: true,
      sensitivity: "base",
    }),
  );

  return schedule;
}

function hasTitle(entry) {
  return !!entry.get("title") || !!entry.get("subtitle");
}

function renderDocument(ctx) {
  // console.log("rendering");
  Render.makeOverview(ctx.currentSchedule);
  document.querySelector("#details").innerHTML = "";
  ctx.currentSchedule.forEach(Render.makeDetail);
  Intersection.listenForActiveSlide();

  Render.makePictures(ctx.images);
}

function exportImages(ctx) {
  Export.downloadAll();
}

/**
 * ===== Reducers =====
 */

function setFileList(ctx, event) {
  // console.log("files are", event.data);
  return { ...ctx, fileList: event.data };
}

function populateSchedule(ctx, event) {
  return {
    ...ctx,
    // originalSchedule: event.data.schedule,
    currentSchedule: event.data.schedule,
    // missingFields: findMissingFields(event.data.schedule),
  };
}

function updateSchedule(ctx, event) {
  let newSchedule = ctx.currentSchedule;
  newSchedule[event.target] = event.value;
  return {
    ...ctx,
    currentSchedule: newSchedule,
    // missingFields: findMissingFields(newSchedule),
  };
}

function setIllustration(ctx, event) {
  let schedule = ctx.currentSchedule;
  if (event.image) {
    schedule[event.target].set("illustration", event.image);
  }
  if (event.color) {
    schedule[event.target].set("color", event.color);
  }
  if (event.light !== undefined) {
    schedule[event.target].set("colorIsLight", event.light);
  }
  return {
    ...ctx,
    currentSchedule: schedule,
  };
}

// function resetSchedule(ctx) {
//   return {
//     ...ctx,
//     currentSchedule: originalSchedule,
//   };
// }

/**
 * ===== Guards =====
 */

function isComplete(ctx) {
  return ctx.missingFields.length === 0;
}

/**
 * ===== Helpers =====
 */

function findMissingFields(schedule) {
  return schedule;
}
