// scenes.js — the six cases: names, time limits, and where each difference
// hides (centre + forgiving click radius in the 640x480 picture space).
// The painters in draw.js read the same coordinates, so a ring always lands
// exactly on the thing that changed. `label` is revealed once a find is made.

export const PICTURE_W = 640;
export const PICTURE_H = 480;

export const SCENES = [
  {
    id: "harbor",
    name: "1 · Harbor Dawn",
    short: "Harbor",
    blurb: "Fishing boats, a lighthouse, and five quiet changes at dawn.",
    seconds: 120,
    hints: 3,
    diffs: [
      { id: "lighthouse", x: 96, y: 205, r: 42, label: "The lighthouse stripes changed colour" },
      { id: "sail", x: 332, y: 342, r: 44, label: "The middle boat got an orange sail" },
      { id: "gull", x: 452, y: 104, r: 34, label: "One seagull flew away" },
      { id: "roof", x: 508, y: 250, r: 40, label: "The last cottage has a green roof now" },
      { id: "buoy", x: 188, y: 418, r: 36, label: "The buoy lost its stripes" },
    ],
  },
  {
    id: "garden",
    name: "2 · Garden Tea Party",
    short: "Garden",
    blurb: "Cake, a cat, and butterflies that may not all be there.",
    seconds: 120,
    hints: 3,
    diffs: [
      { id: "teapot", x: 318, y: 282, r: 40, label: "The teapot turned purple" },
      { id: "cherry", x: 412, y: 292, r: 36, label: "The cherry vanished from the cake" },
      { id: "cat", x: 196, y: 374, r: 42, label: "The cat grew a striped tail" },
      { id: "flowers", x: 538, y: 404, r: 40, label: "The tulips changed from pink to blue" },
      { id: "butterfly", x: 472, y: 126, r: 36, label: "A butterfly is missing" },
    ],
  },
  {
    id: "kitchen",
    name: "3 · The Cozy Kitchen",
    short: "Kitchen",
    blurb: "Something is cooking — and six details are off.",
    seconds: 135,
    hints: 3,
    diffs: [
      { id: "clock", x: 528, y: 92, r: 38, label: "The clock jumped an hour ahead" },
      { id: "jar", x: 178, y: 148, r: 36, label: "The middle jar holds lemons now" },
      { id: "pot", x: 332, y: 298, r: 42, label: "The pot lost its lid (and gained steam)" },
      { id: "magnet", x: 92, y: 238, r: 36, label: "A fridge magnet changed shape" },
      { id: "fruit", x: 546, y: 322, r: 40, label: "An apple became an orange" },
      { id: "bird", x: 306, y: 108, r: 36, label: "The bird outside the window left" },
    ],
  },
  {
    id: "market",
    name: "4 · Night Market",
    short: "Market",
    blurb: "Lanterns, noodle steam, and six swaps in the crowd of stalls.",
    seconds: 135,
    hints: 3,
    diffs: [
      { id: "moon", x: 562, y: 68, r: 38, label: "The crescent moon flipped around" },
      { id: "lantern", x: 212, y: 118, r: 36, label: "One lantern turned green" },
      { id: "awning", x: 138, y: 222, r: 44, label: "The left stall's awning lost its stripes" },
      { id: "sign", x: 404, y: 200, r: 38, label: "The noodle sign's star became a moon" },
      { id: "balloon", x: 526, y: 252, r: 38, label: "A balloon drifted away" },
      { id: "crate", x: 298, y: 398, r: 42, label: "The oranges became apples" },
    ],
  },
  {
    id: "orbit",
    name: "5 · Orbital Greenhouse",
    short: "Orbit",
    blurb: "Seven small malfunctions aboard a very leafy space station.",
    seconds: 150,
    hints: 3,
    diffs: [
      { id: "planet", x: 522, y: 96, r: 46, label: "The planet lost its ring" },
      { id: "panel", x: 96, y: 322, r: 40, label: "A control light switched from green to red" },
      { id: "robot", x: 322, y: 322, r: 44, label: "The robot's antenna ball changed colour" },
      { id: "bloom", x: 472, y: 332, r: 40, label: "The big bloom turned from pink to gold" },
      { id: "star", x: 182, y: 78, r: 34, label: "A bright star winked out" },
      { id: "visor", x: 566, y: 298, r: 38, label: "The spare helmet's visor went dark" },
      { id: "valve", x: 232, y: 182, r: 36, label: "The pipe valve wheel changed colour" },
    ],
  },
  {
    id: "snow",
    name: "6 · Snowy Village",
    short: "Village",
    blurb: "The final case: seven changes in the falling snow.",
    seconds: 150,
    hints: 3,
    diffs: [
      { id: "scarf", x: 486, y: 348, r: 40, label: "The snowman's scarf changed colour" },
      { id: "smoke", x: 202, y: 158, r: 44, label: "One chimney stopped smoking" },
      { id: "window", x: 286, y: 273, r: 38, label: "A cottage window went dark" },
      { id: "ornament", x: 64, y: 332, r: 40, label: "The pine tree gained golden ornaments" },
      { id: "sled", x: 382, y: 414, r: 42, label: "The sled was repainted teal" },
      { id: "lamp", x: 564, y: 298, r: 38, label: "The street lamp went out" },
      { id: "comet", x: 96, y: 66, r: 40, label: "A comet appeared over the village" },
    ],
  },
];

/** Nearest unfound difference to a click, or null. Slightly generous radii
 *  keep the hunt fair on smaller screens. */
export function findDifferenceAt(scene, foundIds, x, y) {
  let best = null;
  let bestDist = Infinity;
  for (const diff of scene.diffs) {
    if (foundIds.has(diff.id)) continue;
    const dist = Math.hypot(diff.x - x, diff.y - y);
    if (dist <= diff.r && dist < bestDist) {
      best = diff;
      bestDist = dist;
    }
  }
  return best;
}

/** True when the click lands on a difference that is already ringed. */
export function isAlreadyFound(scene, foundIds, x, y) {
  return scene.diffs.some(
    (diff) => foundIds.has(diff.id) && Math.hypot(diff.x - x, diff.y - y) <= diff.r,
  );
}
