// Depth level (0-100%), shown in the bar at the bottom right.
// Each ingredient gets a score from 0 to 1 (value / target, capped at 1);
// the result is the weighted average. Targets and weights are in CONFIG.DEPTH.
//   blobs        how many blobs there are
//   clusters     how many groups of 2+ linked blobs there are
//   connections  how many linked pairs sit inside clusters
//   variety      how different the blob sizes are inside clusters

// Spread of blob sizes in one cluster: standard deviation of the radii / average radius
function sizeVariety(group) {
  const mean = group.reduce((sum, b) => sum + b.r, 0) / group.length;
  const variance = group.reduce((sum, b) => sum + (b.r - mean) ** 2, 0) / group.length;
  return Math.sqrt(variance) / mean;
}

function depthScores() {
  const targets = CONFIG.DEPTH.TARGETS;
  const groups = clusters.filter((c) => c.length > 1);

  let connections = 0;
  let varietySum = 0;
  let varietyBlobs = 0;
  groups.forEach((group) => {
    for (let i = 0; i < group.length; i++) {
      for (let j = i + 1; j < group.length; j++) {
        if (linked(group[i], group[j])) connections++;
      }
    }
    varietySum += sizeVariety(group) * group.length;   // bigger clusters count more
    varietyBlobs += group.length;
  });
  const variety = varietyBlobs ? varietySum / varietyBlobs : 0;

  const score = (value, target) => Math.min(1, value / target);
  return {
    blobs: score(blobs.length, targets.blobs),
    clusters: score(groups.length, targets.clusters),
    connections: score(connections, targets.connections),
    variety: score(variety, targets.variety)
  };
}

function depthLevel() {
  const weights = CONFIG.DEPTH.WEIGHTS;
  const scores = depthScores();
  let total = 0;
  let weightSum = 0;
  for (const key in weights) {
    total += weights[key] * scores[key];
    weightSum += weights[key];
  }
  return { total: total / weightSum, parts: scores };
}

// In the browser console, getDepth() shows the four scores
window.getDepth = depthLevel;

let lastDepth = -1;
function renderDepth() {
  if (!$("depth")) return;
  const percent = Math.round(depthLevel().total * 100);
  if (percent === lastDepth) return;   // only touch the page when the number changes
  lastDepth = percent;
  $("depth").setAttribute("aria-valuenow", percent);
  $("depthLabel").textContent = `Depth level: ${percent}%`;
  $("depthFill").style.width = percent + "%";
}
