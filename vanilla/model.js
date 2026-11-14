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
      Robot.transition(
        "reset",
        "populated",
        Robot.reduce(resetSchedule),
        Robot.action(renderDocument),
      ),
      Robot.transition("upload", "parsing", Robot.reduce(setFileList)),
      Robot.transition(
        "export",
        "exporting",
        // Robot.guard(isComplete)
      ),
      Robot.transition("export", "confirmation"),
    ),
    confirmation: Robot.state(
      Robot.transition("confirm", "exporting"),
      Robot.transition("cancel", "populated"),
    ),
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
    originalSchedule: [],
    currentSchedule: [],
    images: new Map(),
    missingFields: [],
  }),
);

export const model = Robot.interpret(machine, () => {
  // console.log("currently", model.machine.current, "with", model.context);
  document.body.setAttribute("robot-state", model.machine.current);
});

/**
 * ===== Actions =====
 */

function schema(data) {
  // console.log(data);
  return new Map([
    ["title", data["Title"] ?? data["Title/Series"]],
    ["subtitle", data["Subtitle"]],
    ["date", data["Date"]],
    ["startTime", data["Start Time"]],
    ["endTime", data["End Time"]],
    ["description", data["Description"]],
    ["image", data["Image"]],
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
        const text = await file.text();
        const parsed = Papa.parse(text, {
          header: true,
          complete: (results) => {
            const entries = results.data.map(schema).filter(hasTitle);
            ctx.originalSchedule = merge(ctx.originalSchedule, entries);
            ctx.currentSchedule = merge(ctx.currentSchedule, entries);
            document.body.classList.add("has-schedule");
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
  return { ...ctx, fileList: event.data };
}

function populateSchedule(ctx, event) {
  return {
    ...ctx,
    originalSchedule: event.data.schedule,
    currentSchedule: event.data.schedule,
    missingFields: findMissingFields(event.data.schedule),
  };
}

function updateSchedule(ctx, event) {
  let newSchedule = ctx.currentSchedule;
  newSchedule[event.target] = event.value;
  return {
    ...ctx,
    currentSchedule: newSchedule,
    missingFields: findMissingFields(newSchedule),
  };
}

function resetSchedule(ctx) {
  return {
    ...ctx,
    currentSchedule: originalSchedule,
  };
}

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
