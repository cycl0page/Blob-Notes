// Creating, editing and deleting blobs

// Colour helpers: keep blobs readable under white text
function luminance(h, s, l) {
  s /= 100; l /= 100;
  const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  const lin = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin(f(0)) + 0.7152 * lin(f(8)) + 0.0722 * lin(f(4));
}
function readableLight(h, s) {
  let l = CONFIG.START_LIGHT;
  while (l > CONFIG.MIN_LIGHT && 1.05 / (luminance(h, s, l) + 0.05) < CONFIG.MIN_TEXT_CONTRAST) l--;
  return l;
}
let lastHue = -1;
function pickHue() {
  let h;
  do { h = CONFIG.PALETTE[Math.floor(Math.random() * CONFIG.PALETTE.length)]; } while (h === lastHue && CONFIG.PALETTE.length > 1);
  return (lastHue = h);
}
const baseFontPx = () => CONFIG.FONT_SIZES[CONFIG.DEFAULT_FONT_LEVEL - 1];
const fontPx = (b) => CONFIG.FONT_SIZES[b.fontLevel - 1] || baseFontPx();

function spawn(x, y) {
  const rnd = () => Math.random() * 2 - 1;
  const n = CONFIG.LUMPS_MIN + Math.floor(Math.random() * (CONFIG.LUMPS_MAX - CONFIG.LUMPS_MIN + 1));
  const hue = pickHue();
  const sat = CONFIG.SAT_MIN + Math.random() * (CONFIG.SAT_MAX - CONFIG.SAT_MIN);
  const light = readableLight(hue, sat);
  const shape = document.createElementNS(NS, "path");
  const el = document.createElement("div");
  el.className = "note";
  el.contentEditable = "false";
  el.setAttribute("role", "textbox");
  el.setAttribute("aria-label", "Blob label");
  const b = {
    x, y, vx: 0, vy: 0, r: 0, hue, sat, light, fontLevel: CONFIG.DEFAULT_FONT_LEVEL, pinned: false, shape, el,
    // this blob's random "DNA", kept for its whole life
    seeds: Array.from({ length: n }, rnd),
    phases: Array.from({ length: n }, () => Math.random() * 6.283),
    angle: Math.random() * 360,
    stretch: rnd()
  };
  el.addEventListener("blur", () => stopEdit(b));
  blobLayer.appendChild(shape);
  stage.appendChild(el);
  blobs.push(b);
  record(() => removeBlob(b));
  say("Blob added");
  startEdit(b);
}

function startEdit(b) {
  b.el.contentEditable = "true";
  b.el.classList.add("editing");
  b.el.focus();
  const sel = getSelection(); sel.selectAllChildren(b.el); sel.collapseToEnd();
  const before = b.el.textContent;
  const entry = record(() => { b.el.textContent = before; if (editing && editing.b === b) b.el.blur(); });
  editing = { b, before, entry };
}

// Leaving a note never deletes it, even when empty.
function stopEdit(b) {
  if (!editing || editing.b !== b) return;
  b.el.contentEditable = "false";
  b.el.classList.remove("editing");
  if (b.el.textContent === editing.before && history[history.length - 1] === editing.entry) history.pop();
  editing = null;
}

function removeBlob(b) {
  b.shape.remove(); b.el.remove();
  const i = blobs.indexOf(b);
  if (i >= 0) blobs.splice(i, 1);
}

function setFontLevel(b, level) {
  if (level === b.fontLevel) return;
  const prev = b.fontLevel;
  b.fontLevel = level;
  record(() => { b.fontLevel = prev; });
  say(`Text size ${level}`);
}

// Palette hues in colour-wheel order (red, orange, green, teal, blue, purple, pink).
// It is built from CONFIG.PALETTE, so editing the palette updates the number keys too.
function hueOrder() {
  return [...CONFIG.PALETTE].sort((a, b) => a - b);
}

// Right-click hold + number key. The ordered palette is cut into 9 slices, one per key (1 = reds, 9 = pinks).
// Pressing the same key again steps through the hues inside that slice.
function setColourKey(b, key) {
  const hues = hueOrder();
  const start = Math.floor(((key - 1) * hues.length) / 9);
  const end = Math.max(Math.floor((key * hues.length) / 9), start + 1);
  const slice = hues.slice(start, end);
  const hue = slice[(slice.indexOf(b.hue) + 1) % slice.length];
  if (hue === b.hue) return;

  const previous = { hue: b.hue, light: b.light };
  b.hue = hue;
  b.light = readableLight(b.hue, b.sat);               // keeps white text readable
  record(() => { b.hue = previous.hue; b.light = previous.light; });
  say(`Colour ${key}`);
}

function hitTest(x, y) {
  for (let i = blobs.length - 1; i >= 0; i--)
    if (Math.hypot(x - blobs[i].x, y - blobs[i].y) < blobs[i].r) return blobs[i];
  return null;
}
