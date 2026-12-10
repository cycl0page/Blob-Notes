// Drawing blobs, the goo filter and the debug overlay

// Smooth closed outline through points around a unit circle (Catmull-Rom converted to bezier curves).
function blobPath(rad) {
  const n = rad.length, f = (v) => v.toFixed(3);
  const p = rad.map((r, i) => [Math.cos((i / n) * 6.2832) * r, Math.sin((i / n) * 6.2832) * r]);
  let d = `M${f(p[0][0])},${f(p[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = p[(i + n - 1) % n], p1 = p[i], p2 = p[(i + 1) % n], p3 = p[(i + 2) % n];
    d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)},${f(p1[1] + (p2[1] - p0[1]) / 6)} ` +
         `${f(p2[0] - (p3[0] - p1[0]) / 6)},${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])},${f(p2[1])}`;
  }
  return d + "Z";
}

function applyFilter() {
  $("gooBlur").setAttribute("stdDeviation", CONFIG.GOO_BLUR);
  $("gooMatrix").setAttribute("values", `1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 ${CONFIG.GOO_CONTRAST} ${CONFIG.GOO_CUTOFF}`);
}

function render() {
  const wobble = CONFIG.RESPECT_REDUCED_MOTION && reduceMotion.matches ? 0 : CONFIG.WOBBLE;
  const t = performance.now() * CONFIG.WOBBLE_SPEED;
  blobs.forEach((b) => {
    const rad = b.seeds.map((s, i) => 1 + s * CONFIG.IRREGULARITY + Math.sin(t + b.phases[i]) * wobble);
    const sq = 1 + b.stretch * CONFIG.SQUASH;
    b.shape.setAttribute("d", blobPath(rad));
    b.shape.setAttribute("transform", `translate(${b.x.toFixed(1)} ${b.y.toFixed(1)}) rotate(${b.angle.toFixed(0)}) ` +
      `scale(${(b.r * sq).toFixed(2)} ${(b.r / sq).toFixed(2)})`);
    b.shape.setAttribute("fill", `hsl(${b.hue}, ${b.sat.toFixed(0)}%, ${b.light}%)`);
    b.el.style.fontSize = `${fontPx(b)}px`;
    b.el.style.maxHeight = `${b.r * 1.7}px`;
    b.el.style.width = `${b.r * CONFIG.LABEL_WIDTH}px`;
    b.el.style.transform = `translate(${b.x - b.r * CONFIG.LABEL_WIDTH / 2}px, ${b.y}px) translateY(-50%)`;
  });
  renderDebug();
  renderDepth();
}

// Debug overlay: dashed links and a label per cluster (turn off with CONFIG.SHOW_DEBUG)
function renderDebug() {
  let html = "";
  if (CONFIG.SHOW_DEBUG) clusters.forEach((c, k) => {
    for (let i = 0; i < c.length; i++)
      for (let j = i + 1; j < c.length; j++)
        if (linked(c[i], c[j])) html += `<line x1="${c[i].x}" y1="${c[i].y}" x2="${c[j].x}" y2="${c[j].y}" stroke="#fff" stroke-opacity=".4" stroke-dasharray="3 4"/>`;
    const cx = c.reduce((s, b) => s + b.x, 0) / c.length, cy = Math.min(...c.map((b) => b.y - b.r)) - 8;
    html += `<text x="${cx}" y="${cy}" fill="#fff" fill-opacity=".55" font-size="10" style="font-family:var(--font-label)" text-anchor="middle">cluster ${k + 1} · ${c.length} note${c.length > 1 ? "s" : ""}</text>`;
  });
  debugLayer.innerHTML = html;
}
