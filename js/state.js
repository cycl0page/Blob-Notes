// Shared state, plus the undo history (Escape walks back through it)

const $ = (id) => document.getElementById(id);
const stage = $("stage"), blobLayer = $("blobs"), debugLayer = $("debug");
const NS = "http://www.w3.org/2000/svg";
// Each blob: position (x, y), velocity (vx, vy), radius r, colour (hue, sat, light), text size level,
// its SVG shape and text element, and a few random numbers that give it its own outline.
const blobs = [];
let clusters = [];
let drag = null;
let viewW = innerWidth, viewH = innerHeight;
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");

const history = [];
let editing = null;

function say(msg) { const el = $("status"); if (el) el.textContent = msg; }

function record(undoFn) {
  const entry = { undo: undoFn };
  history.push(entry);
  if (history.length > CONFIG.MAX_UNDO) history.shift();
  return entry;
}

function undo() {
  // Mid-edit with nothing new typed: leave the note first so one Escape always undoes something visible.
  if (editing && editing.b.el.textContent === editing.before) editing.b.el.blur();
  const entry = history.pop();
  if (entry) entry.undo();
  say(entry ? "Undone" : "Nothing to undo");
}
