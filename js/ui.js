// Date, settings panel, background colour wheel and title

function formatDate(d) {
  const n = d.getDate(), suffix = n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10 > 3 ? 0 : n % 10];
  return `${n}${suffix} ${d.toLocaleString("en-GB", { month: "long" })} ${d.getFullYear()}`;
}

// Settings panel: built from SLIDERS, opened by the button (or closed with Esc while focus is inside it)
function setPanel(open) {
  const panel = $("panel"), btn = $("settingsBtn");
  if (panel) panel.hidden = !open;
  if (btn) btn.setAttribute("aria-expanded", String(open));
}
function buildPanel() {
  const panel = $("panel");
  if (!panel) return;
  SLIDERS.forEach(([group, rows]) => {
    panel.insertAdjacentHTML("beforeend", `<h4>${group}</h4>`);
    rows.forEach(([key, label, min, max, step]) => {
      const item = document.createElement("div");
      item.innerHTML = `<div class="row"><span>${label}</span><b></b></div>`;
      const val = item.querySelector("b");
      const input = Object.assign(document.createElement("input"), { type: "range", min, max, step, value: CONFIG[key] });
      const show = () => (val.textContent = +CONFIG[key].toFixed(3));
      input.addEventListener("input", () => { CONFIG[key] = +input.value; show(); applyFilter(); applyBg(); });
      input.setAttribute("aria-label", label);
      show(); item.append(input); panel.append(item);
    });
  });
  setPanel(CONFIG.PANEL_OPEN_AT_START);
  const btn = $("settingsBtn");
  if (btn) btn.addEventListener("click", () => setPanel(panel.hidden));
}

// Background colour wheel. Delete the #bgPicker div to remove it (the background then stays at CONFIG.BG_*).
function applyBg() {
  document.documentElement.style.setProperty("--bg", `hsl(${CONFIG.BG_HUE}, ${CONFIG.BG_SAT}%, ${CONFIG.BG_LIGHT}%)`);
  const ring = $("bgRing"), thumb = $("bgThumb");
  if (!ring || !thumb) return;
  ring.setAttribute("aria-valuenow", CONFIG.BG_HUE);
  const ang = ((180 + CONFIG.BG_HUE) % 360) * Math.PI / 180;
  const half = ring.offsetWidth / 2, rad = half - 7;
  thumb.style.left = `${half + Math.sin(ang) * rad}px`;
  thumb.style.top = `${half - Math.cos(ang) * rad}px`;
}
function buildBgPicker() {
  const ring = $("bgRing");
  if (ring) {
    let down = false;
    const setFrom = (e) => {
      const r = ring.getBoundingClientRect();
      const theta = Math.atan2(e.clientX - (r.left + r.width / 2), -(e.clientY - (r.top + r.height / 2))) * 180 / Math.PI;
      CONFIG.BG_HUE = Math.round((theta + 540) % 360);
      applyBg();
    };
    ring.addEventListener("pointerdown", (e) => { down = true; ring.setPointerCapture(e.pointerId); setFrom(e); });
    ring.addEventListener("pointermove", (e) => { if (down) setFrom(e); });
    ring.addEventListener("pointerup", () => (down = false));
    ring.addEventListener("keydown", (e) => {
      const dir = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5 }[e.key];
      if (!dir) return;
      e.preventDefault();
      CONFIG.BG_HUE = (CONFIG.BG_HUE + dir + 360) % 360;
      applyBg();
    });
  }
  applyBg();
}

// Title: Enter finishes editing instead of adding a new line
const titleEl = $("title");
if (titleEl) titleEl.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); titleEl.blur(); } });
if ($("date")) $("date").textContent = formatDate(new Date());
