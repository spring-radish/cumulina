import * as Robot from "robot3";
import * as Messaging from "./messaging.js";
import * as Papa from "papaparse";
import * as Render from "./render.js";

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
      Robot.transition("export", "exporting", Robot.guard(isComplete)),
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
    overviewSplits: [],
  }),
);

export const model = Robot.interpret(machine, () =>
  console.log("currently", model.machine.current, "with", model.context),
);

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
            const entries = results.data.map(schema);
            ctx.originalSchedule = ctx.originalSchedule.concat(entries);
            ctx.currentSchedule = ctx.currentSchedule.concat(entries);
          },
        });
      } else if (file.type.startsWith("image/")) {
        ctx.images.set(`${file.name}`, URL.createObjectURL(file));
      } else {
        Messaging.alert(`The file ${file.name} looks like a ${file.type}.`);
      }
    }
    resolve({ ...ctx, fileList: [] });
  });
}

function renderDocument(ctx) {
  // console.log("rendering");
  Render.makeOverview(ctx.currentSchedule);
}

function exportImages(ctx) {}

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
