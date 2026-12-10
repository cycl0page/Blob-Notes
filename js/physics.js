// Blob growth, magnetism and clusters (runs every frame)

function step() {
  // 1) radius eases to a target based on text length (this also gives the spawn "pop")
  blobs.forEach((b) => {
    const k = 1 + (fontPx(b) / baseFontPx() - 1) * CONFIG.TEXT_SCALE_STRENGTH;
    const grow = Math.min(CONFIG.MAX_GROW, b.el.textContent.length * CONFIG.GROW_PER_CHAR);
    b.r += ((CONFIG.BASE_R + grow) * k - b.r) * CONFIG.GROW_EASE;
  });

  // 2) magnetism: each close pair is a spring toward its resting distance
  for (let i = 0; i < blobs.length; i++) {
    for (let j = i + 1; j < blobs.length; j++) {
      const a = blobs[i], b = blobs[j];
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.01;
      const gap = d - (a.r + b.r);
      if (gap > CONFIG.ATTRACT_RANGE) continue;
      const fade = Math.min(1, 1 - gap / CONFIG.ATTRACT_RANGE);
      const rest = (a.r + b.r) * CONFIG.OVERLAP;
      const f = (d - rest) * CONFIG.ATTRACT_STRENGTH * fade;
      if (!a.pinned) { a.vx += (dx / d) * f; a.vy += (dy / d) * f; }
      if (!b.pinned) { b.vx -= (dx / d) * f; b.vy -= (dy / d) * f; }
    }
  }

  // 3) move, and keep blobs inside the window
  blobs.forEach((b) => {
    if (b.pinned) return;
    b.vx *= CONFIG.DAMPING; b.vy *= CONFIG.DAMPING;
    b.x = Math.min(innerWidth - b.r * 0.5, Math.max(b.r * 0.5, b.x + b.vx));
    b.y = Math.min(innerHeight - b.r * 0.5, Math.max(b.r * 0.5, b.y + b.vy));
  });

  clusters = findClusters();
}

// Two blobs are linked when the gap between their edges is smaller than LINK_GAP
const linked = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) - a.r - b.r < CONFIG.LINK_GAP;

// Group blobs into clusters: linked blobs end up in the same group
function findClusters() {
  const groupOf = blobs.map((_, i) => i);                    // every blob starts in its own group
  const root = (i) => (groupOf[i] === i ? i : (groupOf[i] = root(groupOf[i])));

  for (let i = 0; i < blobs.length; i++) {
    for (let j = i + 1; j < blobs.length; j++) {
      if (linked(blobs[i], blobs[j])) groupOf[root(i)] = root(j);   // merge the two groups
    }
  }

  const groups = {};
  blobs.forEach((b, i) => {
    const id = root(i);
    if (!groups[id]) groups[id] = [];
    groups[id].push(b);
  });
  return Object.values(groups);
}

// Handy from the browser console: the note text grouped by cluster
// (a starting point for keyword names per cluster)
window.getClusters = () => clusters.map((c) => c.map((b) => b.el.textContent.trim()));
