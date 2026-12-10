// Everything you might want to change. Edit a value here and reload the page.
// The settings panel changes the same values live, but only until you reload.

const CONFIG = {
  // --- Size ---
  BASE_R: 62,              // radius of an empty blob (px)
  GROW_PER_CHAR: 0.35,     // radius added per typed character
  MAX_GROW: 40,            // cap on growth from text

  // --- Shape: each new blob rolls its own random shape within these limits ---
  IRREGULARITY: 0.28,      // lumpiness. 0 = perfect circle, 0.5 = very deformed
  SQUASH: 0.25,            // oval stretch in a random direction
  WOBBLE: 0.04,            // slow breathing of the outline. 0 = frozen
  WOBBLE_SPEED: 0.0012,    // breathing speed

  // --- Goo look: how the merge looks ---
  GOO_BLUR: 14,            // bigger = longer, softer necks between blobs
  GOO_CONTRAST: 20,        // bigger = crisper edge, smaller = fuzzy edge
  GOO_CUTOFF: -8,          // closer to 0 = merges more eagerly, more negative = must nearly touch

  // --- Magnetism: how blobs move near each other ---
  ATTRACT_RANGE: 15,       // edge-to-edge gap (px) where pulling starts
  ATTRACT_STRENGTH: 0.001, // pull force. 0 = blobs never move on their own
  OVERLAP: 0.93,           // resting distance as a share of (r1 + r2). 1 = touching, 0.6 = deeply merged
  DAMPING: 0.86,           // 1 = wobbles forever, 0.7 = settles fast

  // --- Clusters ---
  LINK_GAP: 42,            // blobs with an edge gap below this count as one cluster

  // --- Colour: each blob picks a hue from PALETTE, then is darkened until WHITE text on it is readable ---
  PALETTE: [0, 14, 28, 150, 168, 182, 196, 210, 225, 242, 262, 280, 298, 315, 332, 348], // hues 0-360. Add or remove freely
  SAT_MIN: 68, SAT_MAX: 92,  // each blob gets a random saturation % in this range
  START_LIGHT: 56,           // brightest a blob may start at (the contrast rule lowers it where needed)
  MIN_TEXT_CONTRAST: 4.5,    // white-text contrast needed. 4.5 = WCAG AA (safe). 3 = brighter colours, harder to read
  MIN_LIGHT: 12,             // the contrast rule never darkens a colour below this lightness %

  // --- Text size: hold a blob and press 1-9. Key 1 = first number, key 3 = 14px = the default size. ---
  FONT_SIZES: [9, 11, 14, 18, 22, 28, 34, 42, 52],  // px for keys 1..9. Change the scale here
  DEFAULT_FONT_LEVEL: 3,
  TEXT_SCALE_STRENGTH: 1,   // how much a blob's size follows its text size. 0 = not at all, 1 = fully proportional, 1.5 = exaggerated

  // --- Background colour (the wheel sets BG_HUE; BG_SAT has a slider in settings; lightness stays low so white text stays readable) ---
  BG_HUE: 256, BG_SAT: 38, BG_LIGHT: 17,   // BG_SAT: 0 = grey, 100 = very vivid

  // --- Depth level (bottom-right bar). See depthLevel() for the formula. ---
  // Each ingredient is scored 0 to 1 and reaches 1 once it hits its TARGET, so 100% = every target met.
  DEPTH: {
    WEIGHTS: { blobs: 0.20, clusters: 0.25, connections: 0.30, variety: 0.25 }, // importance of each; they are averaged
    TARGETS: {
      blobs: 10,        // number of blobs for a full score
      clusters: 3,      // number of clusters (groups of 2+ linked blobs)
      connections: 10,  // number of linked pairs inside clusters (the dashed lines in debug mode)
      variety: 0.25     // size variety inside clusters: spread of radii / average radius. ~0.25 = mix of small and big
    }
  },

  // --- Interface ---
  SHOW_DEBUG: true,        // dashed cluster links and labels. Set false for the clean look (there is no on-screen toggle)
  RESIZE_REFLOW: true,     // on window resize, blob positions scale with the window. false = they stay put and are pushed back inside
  CLICK_TOLERANCE: 5,      // px you may move while pressing before it counts as a drag instead of a click
  GROW_EASE: 0.18,         // how fast blobs animate to a new size (0.05 slow .. 0.5 snappy)
  LUMPS_MIN: 6, LUMPS_MAX: 9, // lumps in a new blob's outline (random within this range)
  LABEL_WIDTH: 1.5,        // width of the text area as a multiple of the blob radius
  MAX_UNDO: 200,           // how many steps Escape can walk back
  ESC_DELETES_HELD_BLOB: true, // pressing Escape while holding a blob deletes it (next Escape undoes that). false = Esc does nothing while holding
  RESPECT_REDUCED_MOTION: true, // freeze the breathing wobble if the computer asks for reduced motion
  PANEL_OPEN_AT_START: false
};

/* Sliders shown in the settings panel: [group, [[config key, label, min, max, step], ...]].
   add, remove or reorder rows. Any key from CONFIG works. */
const SLIDERS = [
  ["Size and shape", [["BASE_R", "Blob size", 30, 120, 1], ["TEXT_SCALE_STRENGTH", "Follows text size", 0, 1.5, 0.05], ["IRREGULARITY", "Lumpiness", 0, 0.5, 0.01],
                      ["SQUASH", "Oval stretch", 0, 0.5, 0.01], ["WOBBLE", "Wobble", 0, 0.12, 0.005]]],
  ["Goo",            [["GOO_BLUR", "Blur", 2, 30, 1], ["GOO_CUTOFF", "Cutoff", -14, -2, 0.5]]],
  ["Magnetism",      [["ATTRACT_RANGE", "Range", 0, 220, 5], ["ATTRACT_STRENGTH", "Strength", 0, 0.04, 0.001],
                      ["OVERLAP", "Overlap", 0.5, 1, 0.01]]],
  ["Clusters",       [["LINK_GAP", "Link gap", 0, 120, 1]]],
  ["Background",     [["BG_SAT", "Saturation", 0, 100, 1]]]
];
