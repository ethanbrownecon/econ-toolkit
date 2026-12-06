// Turns the website's cheat sheet (../docs/reference/cheatsheet.md) into data the extension ships with.
import { readFileSync } from "node:fs";

const DOCS = new URL("../../docs/", import.meta.url);
const SITE = "https://ethanbrownecon.github.io/econ-toolkit/";
const LANGUAGES = ["stata", "r", "python"];

const read = (path) => readFileSync(new URL(path, DOCS), "utf8");

function pageUrl(path, heading) {
  const page = path.replace(/(index)?\.md$/, "").replace(/([^/])$/, "$1/");
  const anchor = heading
    ?.toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[-\s]+/g, "-");
  return SITE + page + (anchor ? `#${anchor}` : "");
}

const plain = (text) => text.replace(/[`*]/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");

/** Splits a Markdown table row, ignoring pipes that are escaped or inside backticks. */
export function splitRow(line) {
  const cells = [""];
  let inCode = false;
  const body = line.trim().replace(/^\|/, "").replace(/\|$/, "");
  for (let i = 0; i < body.length; i++) {
    if (body[i] === "\\" && body[i + 1] === "|") cells[cells.length - 1] += body[++i];
    else if (body[i] === "|" && !inCode) cells.push("");
    else {
      if (body[i] === "`") inCode = !inCode;
      cells[cells.length - 1] += body[i];
    }
  }
  return cells.map((cell) => cell.trim());
}

/** The text to put on the clipboard for a table cell, or undefined when the cell holds no code. */
export function copyText(cell) {
  const spans = [...cell.matchAll(/`([^`]+)`/g)].map((match) => match[1]);
  if (spans.length === 0) return undefined;
  const between = cell.replace(/`[^`]+`/g, "").replace(/<br>|\bthen\b|\([^)]*\)|\s/g, "");
  // "a then b" is two steps to copy together; "a or b" is a choice, so copy the first.
  return between === "" ? spans.join("\n") : spans[0];
}

function command(task, section, url, cells) {
  const entry = { task: plain(task), section, url };
  for (const language of LANGUAGES) {
    const cell = cells[language];
    if (cell) entry[language] = { text: cell.replace(/<br>/g, "\n\n"), copy: copyText(cell) };
  }
  return entry;
}

function cheatSheet() {
  const path = "reference/cheatsheet.md";
  const rows = [];
  let section = "";
  let inTable = false;
  for (const line of read(path).split("\n")) {
    if (line.startsWith("## ")) section = line.slice(3).trim();
    if (!line.startsWith("|")) {
      inTable = false;
      continue;
    }
    const cells = splitRow(line);
    if (cells[0] === "Task") inTable = true;
    else if (inTable && !/^[-: ]+$/.test(cells[0])) {
      if (cells.length !== 4) throw new Error(`Expected 4 cells in cheat sheet row: ${line}`);
      const [task, stata, r, python] = cells;
      rows.push(command(task, section, pageUrl(path, section), { stata, r, python }));
    }
  }
  return rows;
}

export const buildCommands = cheatSheet;
