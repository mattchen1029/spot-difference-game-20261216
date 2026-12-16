// draw.js — every picture is painted with canvas shapes, no image files.
// paintScene(ctx, sceneId, altered) draws one panel; when `altered` is true
// the right-hand version applies that scene's differences at exactly the
// coordinates listed in scenes.js. Deterministic: same scene, same pixels.

const W = 640;
const H = 480;

function rect(g, x, y, w, h, fill) { g.fillStyle = fill; g.fillRect(x, y, w, h); }
function rrect(g, x, y, w, h, r, fill) {
  g.fillStyle = fill; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill();
}
function circ(g, x, y, r, fill) { g.fillStyle = fill; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
function ell(g, x, y, rx, ry, fill, rot = 0) {
  g.fillStyle = fill; g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); g.fill();
}
function poly(g, pts, fill) {
  g.fillStyle = fill; g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.closePath(); g.fill();
}
function line(g, x1, y1, x2, y2, stroke, width = 3) {
  g.strokeStyle = stroke; g.lineWidth = width; g.lineCap = "round";
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
}
function ring(g, x, y, r, stroke, width = 3) {
  g.strokeStyle = stroke; g.lineWidth = width;
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke();
}
function skyGrad(g, top, bottom, h = H) {
  const grad = g.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, top); grad.addColorStop(1, bottom);
  g.fillStyle = grad; g.fillRect(0, 0, W, h);
}
function star(g, x, y, r, fill, rot = -Math.PI / 2) {
  g.fillStyle = fill; g.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = rot + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
  }
  g.closePath(); g.fill();
}
function cloud(g, x, y, s, fill = "rgba(255,255,255,0.92)") {
  ell(g, x, y, 34 * s, 17 * s, fill);
  ell(g, x - 26 * s, y + 5 * s, 24 * s, 13 * s, fill);
  ell(g, x + 27 * s, y + 5 * s, 26 * s, 14 * s, fill);
  ell(g, x + 2 * s, y - 11 * s, 24 * s, 15 * s, fill);
}
function sun(g, x, y, r) {
  circ(g, x, y, r + 13, "rgba(255,214,90,0.35)");
  circ(g, x, y, r, "#ffd94d");
  circ(g, x - r * 0.3, y - r * 0.3, r * 0.45, "#ffe98a");
}
function gull(g, x, y, s, stroke = "#33506b") {
  g.strokeStyle = stroke; g.lineWidth = 2.6 * s; g.lineCap = "round";
  g.beginPath();
  g.moveTo(x - 13 * s, y); g.quadraticCurveTo(x - 5 * s, y - 8 * s, x, y);
  g.quadraticCurveTo(x + 5 * s, y - 8 * s, x + 13 * s, y);
  g.stroke();
}
function pineTree(g, x, y, s, trunk = "#6b4a2f", leaf = "#2e7d5b") {
  rect(g, x - 5 * s, y - 22 * s, 10 * s, 24 * s, trunk);
  poly(g, [[x - 34 * s, y - 16 * s], [x + 34 * s, y - 16 * s], [x, y - 74 * s]], leaf);
  poly(g, [[x - 27 * s, y - 52 * s], [x + 27 * s, y - 52 * s], [x, y - 104 * s]], leaf);
  poly(g, [[x - 19 * s, y - 86 * s], [x + 19 * s, y - 86 * s], [x, y - 130 * s]], leaf);
}
function roundTree(g, x, y, s, leaf = "#3f9e4d", leaf2 = "#57b95e") {
  rect(g, x - 7 * s, y - 58 * s, 14 * s, 60 * s, "#7a5230");
  line(g, x, y - 46 * s, x - 30 * s, y - 78 * s, "#7a5230", 8 * s);
  line(g, x, y - 52 * s, x + 32 * s, y - 84 * s, "#7a5230", 8 * s);
  circ(g, x, y - 104 * s, 46 * s, leaf);
  circ(g, x - 38 * s, y - 80 * s, 32 * s, leaf2);
  circ(g, x + 40 * s, y - 82 * s, 34 * s, leaf);
  circ(g, x + 6 * s, y - 128 * s, 30 * s, leaf2);
}
function flower(g, x, y, s, petal, centre = "#ffd94d") {
  line(g, x, y, x, y - 16 * s, "#2e7d5b", 2.4 * s);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    circ(g, x + Math.cos(a) * 6.5 * s, y - 20 * s + Math.sin(a) * 6.5 * s, 5.4 * s, petal);
  }
  circ(g, x, y - 20 * s, 4.4 * s, centre);
}
function grassTufts(g, y, colour, seed = 7) {
  g.strokeStyle = colour; g.lineWidth = 2.2; g.lineCap = "round";
  let n = seed;
  const rnd = () => { n = (n * 16807) % 2147483647; return n / 2147483647; };
  for (let i = 0; i < 70; i++) {
    const x = 8 + rnd() * (W - 16), yy = y + rnd() * (H - y - 8), h = 7 + rnd() * 8;
    g.beginPath();
    g.moveTo(x, yy); g.lineTo(x - 3, yy - h);
    g.moveTo(x + 4, yy); g.lineTo(x + 5, yy - h - 2);
    g.stroke();
  }
}
function cottage(g, x, y, w, h, wall, roof) {
  rect(g, x, y, w, h, wall);
  poly(g, [[x - 9, y + 4], [x + w + 9, y + 4], [x + w / 2, y - h * 0.52]], roof);
  rrect(g, x + w / 2 - 11, y + h - 42, 22, 42, 4, "#6b4a2f");
  circ(g, x + w / 2 + 6, y + h - 21, 2.6, "#ffd94d");
  rrect(g, x + 12, y + 16, 20, 20, 3, "#ffe9a8");
  rrect(g, x + w - 32, y + 16, 20, 20, 3, "#ffe9a8");
  line(g, x + 22, y + 16, x + 22, y + 36, "#8a6a45", 2.4);
  line(g, x + w - 22, y + 16, x + w - 22, y + 36, "#8a6a45", 2.4);
}
function boat(g, x, y, s, hull, sail, flag = "#ff5c5c") {
  line(g, x, y - 78 * s, x, y, "#6b4a2f", 4 * s);
  poly(g, [[x + 4 * s, y - 76 * s], [x + 4 * s, y - 8 * s], [x + 46 * s, y - 8 * s]], sail);
  poly(g, [[x - 4 * s, y - 68 * s], [x - 4 * s, y - 8 * s], [x - 34 * s, y - 8 * s]], "#ffffff");
  poly(g, [[x, y - 84 * s], [x, y - 72 * s], [x + 20 * s, y - 78 * s]], flag);
  poly(g, [[x - 52 * s, y], [x + 56 * s, y], [x + 38 * s, y + 22 * s], [x - 34 * s, y + 22 * s]], hull);
  rect(g, x - 52 * s, y - 4 * s, 108 * s, 7 * s, "#8a5a33");
}
function waves(g, y0, colour) {
  g.strokeStyle = colour; g.lineWidth = 3; g.lineCap = "round";
  for (let row = 0; row < 4; row++) {
    const y = y0 + row * 34;
    for (let i = 0; i < 7; i++) {
      const x = 26 + i * 92 + (row % 2) * 40;
      g.beginPath(); g.arc(x, y, 17, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
    }
  }
}

/* ---------------- Case 1: Harbor Dawn ---------------- */
function paintHarbor(g, A) {
  skyGrad(g, "#8fd0f2", "#ffe3b3", 340);
  sun(g, 548, 72, 30);
  cloud(g, 150, 64, 1); cloud(g, 356, 48, 0.8); cloud(g, 470, 128, 0.65);
  // distant headland
  poly(g, [[0, 330], [0, 262], [120, 224], [250, 262], [330, 330]], "#7fae8e");
  poly(g, [[640, 330], [640, 276], [540, 240], [452, 282], [410, 330]], "#6f9e80");
  // gulls (one vanishes when altered)
  gull(g, 300, 96, 1); gull(g, 356, 128, 0.8); gull(g, 452, 104, 1.05, A ? "rgba(0,0,0,0)" : "#33506b");
  gull(g, 512, 156, 0.7); gull(g, 238, 150, 0.75);
  // lighthouse on its rock
  poly(g, [[38, 348], [158, 348], [132, 306], [64, 306]], "#8d99a6");
  const stripe = A ? "#1fa8a0" : "#e8483f";
  for (let i = 0; i < 5; i++) {
    const y = 168 + i * 30, inset = i * 2.2;
    poly(g, [[76 + inset, y], [118 - inset, y], [120 - inset, y + 30], [74 + inset, y + 30]],
      i % 2 === 0 ? stripe : "#ffffff");
  }
  rect(g, 70, 158, 54, 12, "#33506b");
  rrect(g, 82, 128, 30, 32, 4, "#ffe9a8");
  poly(g, [[76, 130], [118, 130], [97, 106]], "#33506b");
  circ(g, 97, 144, 8, "#fff3b0");
  rrect(g, 89, 282, 16, 26, 6, "#33506b");
  // cottages along the shore
  cottage(g, 196, 268, 84, 66, "#fff1d6", "#c95f3d");
  cottage(g, 300, 280, 76, 54, "#dff0ff", "#4a7fb5");
  cottage(g, 462, 262, 92, 72, "#ffe4ec", A ? "#2e9e6b" : "#c94f7c");
  pineTree(g, 420, 338, 0.72); pineTree(g, 588, 340, 0.62);
  // sea
  const sea = g.createLinearGradient(0, 334, 0, H);
  sea.addColorStop(0, "#2e9ec4"); sea.addColorStop(1, "#1668a0");
  g.fillStyle = sea; g.fillRect(0, 334, W, H - 334);
  ell(g, 548, 352, 46, 6, "rgba(255,217,77,0.55)");
  ell(g, 548, 376, 34, 5, "rgba(255,217,77,0.4)");
  waves(g, 372, "rgba(255,255,255,0.5)");
  // pier
  for (let i = 0; i < 6; i++) rect(g, 120 + i * 26, 386, 9, 44, "#6b4a2f");
  rect(g, 104, 378, 176, 12, "#9a6a3d");
  for (let i = 0; i < 7; i++) line(g, 116 + i * 26, 378, 116 + i * 26, 390, "#7a5230", 2);
  // crates and barrels on the pier
  rrect(g, 128, 348, 30, 30, 3, "#c98d4e"); line(g, 128, 348, 158, 378, "#9a6a3d", 3); line(g, 158, 348, 128, 378, "#9a6a3d", 3);
  rrect(g, 232, 350, 26, 28, 7, "#8a5a33"); line(g, 232, 360, 258, 360, "#6b4a2f", 3); line(g, 232, 370, 258, 370, "#6b4a2f", 3);
  // boats (middle sail changes colour)
  boat(g, 332, 404, 0.95, "#c94f3d", A ? "#ff8a2a" : "#ffffff", "#2e9ec4");
  boat(g, 512, 428, 0.72, "#2e7d6b", "#fff6df", "#ffc94d");
  boat(g, 96, 448, 0.58, "#4a7fb5", "#ffffff", "#ff5c5c");
  // buoy (stripes vanish when altered)
  ell(g, 188, 438, 30, 7, "rgba(255,255,255,0.45)");
  poly(g, [[168, 436], [208, 436], [198, 402], [178, 402]], "#e8483f");
  if (!A) { rect(g, 174, 416, 28, 8, "#ffffff"); rect(g, 179, 402, 18, 7, "#ffffff"); }
  circ(g, 188, 396, 7, "#ffd94d");
  line(g, 188, 402, 188, 390, "#33506b", 3);
}

/* ---------------- Case 2: Garden Tea Party ---------------- */
function paintGarden(g, A) {
  skyGrad(g, "#a5dcff", "#e8fbff", 300);
  sun(g, 70, 66, 27);
  cloud(g, 250, 58, 0.9); cloud(g, 520, 84, 1.05);
  // butterflies (one vanishes when altered)
  const butterfly = (x, y, c1, c2) => {
    ell(g, x - 10, y - 6, 11, 7, c1, -0.6); ell(g, x + 10, y - 6, 11, 7, c1, 0.6);
    ell(g, x - 8, y + 6, 9, 6, c2, 0.5); ell(g, x + 8, y + 6, 9, 6, c2, -0.5);
    ell(g, x, y, 3.4, 11, "#3d2b4f");
  };
  butterfly(150, 150, "#ff9ecf", "#c39bff");
  if (!A) butterfly(472, 126, "#ffb52e", "#ff7a5c");
  butterfly(566, 196, "#6fd3ff", "#4a7fb5");
  // picket fence
  rect(g, 0, 238, W, 10, "#ffffff"); rect(g, 0, 272, W, 10, "#f2f2f2");
  for (let x = 6; x < W; x += 34) {
    poly(g, [[x, 300], [x, 226], [x + 9, 214], [x + 18, 226], [x + 18, 300]], "#ffffff");
  }
  // lawn
  const lawn = g.createLinearGradient(0, 296, 0, H);
  lawn.addColorStop(0, "#6fce62"); lawn.addColorStop(1, "#3f9e4d");
  g.fillStyle = lawn; g.fillRect(0, 296, W, H - 296);
  ell(g, 320, 452, 300, 30, "rgba(255,255,255,0.13)");
  // big tree with apples + swing
  roundTree(g, 96, 330, 1.25);
  for (const [x, y] of [[58, 196], [118, 178], [140, 224], [80, 240], [104, 214]]) circ(g, x, y, 7, "#e8483f");
  line(g, 150, 238, 150, 316, "#8a6a45", 3); line(g, 196, 238, 196, 316, "#8a6a45", 3);
  rrect(g, 140, 314, 66, 10, 4, "#c98d4e");
  // bunting across the garden
  g.strokeStyle = "#8a6a45"; g.lineWidth = 2.4;
  g.beginPath(); g.moveTo(196, 196); g.quadraticCurveTo(400, 258, 612, 188); g.stroke();
  const flagCols = ["#ff5c5c", "#ffc94d", "#4dd8c2", "#6fa8ff", "#ff9ecf"];
  for (let i = 0; i < 11; i++) {
    const t = (i + 0.5) / 11;
    const x = 196 + (612 - 196) * t, y = 196 + (188 - 196) * t + 2 * 62 * t * (1 - t) + 4;
    poly(g, [[x - 13, y], [x + 13, y], [x, y + 26]], flagCols[i % flagCols.length]);
  }
  // tea table
  ell(g, 368, 402, 168, 20, "rgba(0,0,0,0.16)");
  rect(g, 356, 330, 14, 66, "#8a5a33"); rect(g, 452, 330, 14, 66, "#8a5a33");
  rect(g, 268, 330, 14, 66, "#8a5a33");
  rrect(g, 238, 306, 268, 30, 8, "#ffffff");
  rrect(g, 238, 306, 268, 12, 6, "#ffd9e8");
  for (let x = 252; x < 500; x += 26) circ(g, x, 330, 6, "#ffffff");
  // teapot (turns purple when altered)
  const pot = A ? "#8e5cc9" : "#e8483f";
  ell(g, 318, 284, 34, 27, pot);
  poly(g, [[288, 278], [262, 262], [284, 296]], pot);
  g.strokeStyle = pot; g.lineWidth = 8;
  g.beginPath(); g.arc(354, 282, 16, -1.1, 1.1); g.stroke();
  ell(g, 318, 260, 15, 7, pot); circ(g, 318, 252, 6, "#ffd94d");
  circ(g, 306, 280, 6, "rgba(255,255,255,0.75)"); circ(g, 330, 292, 5, "rgba(255,255,255,0.75)");
  // cups
  for (const cx of [262, 372]) {
    rrect(g, cx - 15, 292, 30, 18, 5, "#6fa8ff");
    ell(g, cx, 293, 15, 4.5, "#8a5a33");
    g.strokeStyle = "#6fa8ff"; g.lineWidth = 4;
    g.beginPath(); g.arc(cx + 18, 301, 7, -1.2, 1.2); g.stroke();
  }
  // cake on a stand (cherry vanishes)
  line(g, 412, 306, 412, 322, "#b8c4d4", 6); ell(g, 412, 324, 26, 6, "#b8c4d4");
  rrect(g, 378, 278, 68, 28, 6, "#8a5a33");
  rrect(g, 378, 278, 68, 13, 6, "#ff9ecf");
  for (let x = 386; x < 444; x += 13) circ(g, x, 292, 5, "#ff9ecf");
  if (!A) { circ(g, 412, 270, 9, "#d81b3a"); line(g, 412, 262, 420, 250, "#2e7d5b", 3); }
  else { ell(g, 412, 274, 10, 5, "#ffffff"); }
  // cupcakes
  for (const [cx, icing] of [[468, "#4dd8c2"], [492, "#ffc94d"]]) {
    poly(g, [[cx - 13, 310], [cx + 13, 310], [cx + 9, 290], [cx - 9, 290]], "#c98d4e");
    circ(g, cx, 288, 12, icing); circ(g, cx, 278, 5, "#e8483f");
  }
  // cat on the lawn (tail gains stripes)
  ell(g, 138, 402, 42, 26, "#f5a623");
  circ(g, 104, 380, 23, "#f5a623");
  poly(g, [[88, 366], [84, 342], [104, 356]], "#f5a623");
  poly(g, [[112, 358], [124, 338], [128, 364]], "#f5a623");
  poly(g, [[90, 362], [88, 348], [100, 356]], "#ffb3c2");
  circ(g, 97, 378, 3.4, "#2b2118"); circ(g, 113, 378, 3.4, "#2b2118");
  poly(g, [[102, 386], [108, 386], [105, 391]], "#d81b3a");
  g.strokeStyle = "#f5a623"; g.lineWidth = 13; g.lineCap = "round";
  g.beginPath(); g.moveTo(176, 398); g.quadraticCurveTo(214, 392, 208, 352); g.stroke();
  if (A) {
    g.strokeStyle = "#8a5a00"; g.lineWidth = 6;
    for (const [x, y] of [[198, 390], [208, 372], [208, 354]]) {
      g.beginPath(); g.moveTo(x - 7, y); g.lineTo(x + 7, y - 3); g.stroke();
    }
  }
  ell(g, 116, 424, 16, 8, "#f5a623"); ell(g, 156, 424, 16, 8, "#f5a623");
  // flower beds (right bed changes colour)
  for (let i = 0; i < 6; i++) flower(g, 36 + i * 30, 462, 1, ["#ff5c5c", "#ffc94d", "#ff9ecf"][i % 3]);
  for (let i = 0; i < 5; i++) {
    flower(g, 486 + i * 30, 440 - (i % 2) * 14, 1.15, A ? "#6fa8ff" : "#ff7ab8");
  }
  flower(g, 560, 462, 1, A ? "#6fa8ff" : "#ff7ab8");
  flower(g, 606, 446, 1, "#ffc94d");
  // watering can + birdhouse
  rrect(g, 540, 330, 44, 34, 7, "#2e9ec4");
  poly(g, [[540, 344], [514, 322], [508, 332], [538, 358]], "#2e9ec4");
  g.strokeStyle = "#2e9ec4"; g.lineWidth = 6;
  g.beginPath(); g.arc(562, 330, 16, Math.PI, 0); g.stroke();
  rect(g, 592, 258, 8, 74, "#8a5a33");
  rrect(g, 572, 222, 48, 42, 5, "#c95f3d");
  poly(g, [[566, 224], [626, 224], [596, 198]], "#8a3b2e");
  circ(g, 596, 240, 9, "#3d2b12"); line(g, 586, 256, 606, 256, "#8a5a33", 4);
  grassTufts(g, 330, "rgba(30,110,60,0.55)", 31);
}

/* ---------------- Case 3: The Cozy Kitchen ---------------- */
function paintKitchen(g, A) {
  rect(g, 0, 0, W, 392, "#ffe8c9");
  for (let x = 0; x < W; x += 64) line(g, x, 0, x, 392, "rgba(220,180,130,0.35)", 2);
  rect(g, 0, 392, W, H - 392, "#c98d4e");
  for (let x = -40; x < W; x += 84) line(g, x, H, x + 60, 392, "rgba(140,90,45,0.5)", 3);
  ell(g, 330, 442, 210, 30, "#c94f7c");
  ell(g, 330, 442, 168, 22, "#e87aa5");
  ell(g, 330, 442, 120, 15, "#ffd9e8");
  // window with curtains + bird outside
  rrect(g, 238, 42, 156, 150, 10, "#8a5a33");
  rrect(g, 248, 52, 136, 130, 6, "#a5dcff");
  circ(g, 352, 86, 17, "#ffd94d");
  cloud(g, 288, 84, 0.55); cloud(g, 344, 140, 0.45);
  poly(g, [[248, 182], [300, 138], [348, 182]], "#7fc97f");
  poly(g, [[316, 182], [362, 146], [384, 182]], "#5cab63");
  line(g, 316, 52, 316, 182, "#8a5a33", 7); line(g, 248, 117, 384, 117, "#8a5a33", 7);
  if (!A) {
    ell(g, 306, 112, 15, 11, "#4a7fb5", -0.2);
    circ(g, 319, 104, 8.5, "#4a7fb5");
    poly(g, [[326, 104], [336, 107], [326, 110]], "#ffb52e");
    circ(g, 321, 102, 2.2, "#12202e");
    poly(g, [[292, 116], [276, 124], [294, 124]], "#33506b");
    ell(g, 304, 112, 9, 6, "#6fa8ff", -0.4);
  }
  poly(g, [[238, 42], [276, 42], [262, 168], [238, 192]], "#e87aa5");
  poly(g, [[394, 42], [356, 42], [370, 168], [394, 192]], "#e87aa5");
  rect(g, 230, 34, 172, 10, "#8a5a33");
  // shelf with jars (middle jar changes)
  rect(g, 96, 186, 190, 10, "#8a5a33");
  const jar = (x, fill, lid) => {
    rrect(g, x, 138, 42, 50, 9, "rgba(255,255,255,0.75)");
    rrect(g, x + 4, 152, 34, 32, 7, fill);
    rrect(g, x - 2, 128, 46, 13, 5, lid);
  };
  jar(104, "#e8483f", "#c94f3d");
  jar(157, A ? "#ffd94d" : "#7a4a21", "#8a5a33");
  if (A) { circ(g, 170, 166, 8, "#ffe98a"); circ(g, 186, 174, 8, "#ffe98a"); }
  jar(210, "#57b95e", "#2e7d5b");
  // hanging pans
  line(g, 428, 60, 428, 92, "#8a6a45", 4); circ(g, 428, 116, 25, "#5b6b7d"); circ(g, 428, 116, 18, "#8496ab");
  line(g, 478, 60, 478, 86, "#8a6a45", 4); circ(g, 478, 104, 19, "#c95f3d"); circ(g, 478, 104, 13, "#e88a5c");
  // wall clock (hands jump)
  circ(g, 528, 92, 36, "#ffffff"); ring(g, 528, 92, 36, "#8a5a33", 6);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    circ(g, 528 + Math.cos(a) * 28, 92 + Math.sin(a) * 28, i % 3 === 0 ? 3.4 : 1.9, "#8a6a45");
  }
  const hourA = A ? -Math.PI / 2 + (4 / 12) * Math.PI * 2 : -Math.PI / 2 + (3 / 12) * Math.PI * 2;
  line(g, 528, 92, 528 + Math.cos(hourA) * 17, 92 + Math.sin(hourA) * 17, "#3d2b12", 5);
  line(g, 528, 92, 528, 92 - 25, "#3d2b12", 3.6);
  circ(g, 528, 92, 4, "#e8483f");
  // fridge with magnets (one changes shape)
  rrect(g, 36, 150, 104, 248, 12, "#d7e6f2");
  line(g, 36, 232, 140, 232, "#a9bfd2", 4);
  rrect(g, 126, 176, 7, 40, 3, "#8496ab"); rrect(g, 126, 248, 7, 52, 3, "#8496ab");
  circ(g, 66, 188, 9, "#ff5c5c"); star(g, 104, 196, 11, "#ffc94d");
  if (!A) circ(g, 92, 238, 10, "#4dd8c2");
  else star(g, 92, 238, 13, "#ff5c8a");
  rrect(g, 54, 268, 44, 56, 3, "#ffffff");
  line(g, 61, 282, 91, 282, "#b8c4d4", 3); line(g, 61, 294, 91, 294, "#b8c4d4", 3); line(g, 61, 306, 82, 306, "#b8c4d4", 3);
  circ(g, 76, 268, 6, "#6fa8ff");
  // counter + stove with pot (lid vanishes, steam appears)
  rrect(g, 160, 318, 330, 16, 5, "#8a5a33");
  rect(g, 168, 334, 314, 64, "#f2d7ae");
  for (let i = 0; i < 3; i++) {
    rrect(g, 182 + i * 104, 346, 88, 42, 6, "#e8c48f");
    circ(g, 226 + i * 104, 356, 4.5, "#8a5a33");
  }
  rrect(g, 278, 300, 112, 20, 6, "#3d4450");
  circ(g, 306, 310, 12, "#20262f"); circ(g, 362, 310, 12, "#20262f");
  rrect(g, 296, 262, 76, 42, 9, "#c94f3d");
  rect(g, 296, 262, 76, 10, "#a83e2e");
  g.strokeStyle = "#8a3b2e"; g.lineWidth = 6;
  g.beginPath(); g.arc(292, 284, 11, Math.PI * 0.5, Math.PI * 1.5); g.stroke();
  g.beginPath(); g.arc(376, 284, 11, -Math.PI * 0.5, Math.PI * 0.5); g.stroke();
  if (!A) {
    ell(g, 334, 262, 42, 11, "#e8eef4");
    circ(g, 334, 248, 8, "#3d4450");
  } else {
    ell(g, 334, 264, 36, 8, "#ffb52e");
    g.strokeStyle = "rgba(150,170,190,0.85)"; g.lineWidth = 5; g.lineCap = "round";
    for (const sx of [312, 334, 356]) {
      g.beginPath(); g.moveTo(sx, 252);
      g.quadraticCurveTo(sx - 9, 234, sx, 218);
      g.quadraticCurveTo(sx + 9, 204, sx, 190);
      g.stroke();
    }
  }
  // kettle + toaster on the counter
  ell(g, 214, 292, 26, 24, "#5b6b7d");
  poly(g, [[192, 286], [172, 268], [188, 300]], "#5b6b7d");
  g.strokeStyle = "#3d4450"; g.lineWidth = 6;
  g.beginPath(); g.arc(214, 272, 17, Math.PI, 0); g.stroke();
  rrect(g, 420, 282, 54, 36, 9, "#e87aa5");
  rrect(g, 432, 264, 30, 24, 8, "#f2c078");
  circ(g, 447, 276, 3.4, "#c98d4e");
  // table with fruit bowl (apple becomes orange)
  ell(g, 540, 424, 92, 14, "rgba(0,0,0,0.14)");
  rect(g, 532, 374, 13, 52, "#8a5a33"); rect(g, 596, 374, 13, 52, "#8a5a33");
  rrect(g, 472, 356, 156, 20, 8, "#ffffff");
  rrect(g, 472, 356, 156, 9, 5, "#ffd9e8");
  poly(g, [[498, 330], [586, 330], [566, 358], [518, 358]], "#2e9ec4");
  circ(g, 518, 326, 17, "#e8483f"); line(g, 518, 311, 522, 300, "#6b4a2f", 3.4);
  circ(g, 462 - 0, 356, 0.1, "rgba(0,0,0,0)"); // (anchor kept clear of the bowl)
  circ(g, 546, 320, 18, A ? "#ff8a2a" : "#d81b3a");
  line(g, 546, 304, 551, 293, "#6b4a2f", 3.4);
  ell(g, 556, 300, 9, 5, "#57b95e", -0.5);
  circ(g, 572, 328, 16, "#ffd94d");
  // mug + plant on the sill, cat asleep by the fridge
  rrect(g, 492, 332, 24, 24, 5, "#6fa8ff"); ell(g, 504, 333, 12, 4, "#8a5a33");
  rrect(g, 150, 368, 34, 30, 5, "#c95f3d");
  for (const [x, y, r] of [[158, 356, 12], [176, 348, 14], [190, 360, 11]]) circ(g, x, y, r, "#3f9e4d");
  ell(g, 96, 442, 44, 17, "#8496ab");
  circ(g, 62, 434, 16, "#8496ab");
  poly(g, [[50, 424], [47, 408], [61, 418]], "#8496ab");
  poly(g, [[68, 420], [76, 406], [79, 424]], "#8496ab");
  g.strokeStyle = "#3d4450"; g.lineWidth = 2.6;
  g.beginPath(); g.arc(58, 434, 5, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
  g.beginPath(); g.arc(72, 434, 5, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
}

/* ---------------- Case 4: Night Market ---------------- */
function lantern(g, x, y, r, colour, glow = "rgba(255,190,80,0.30)") {
  circ(g, x, y, r + 12, glow);
  ell(g, x, y, r * 0.82, r, colour);
  g.strokeStyle = "rgba(120,40,20,0.45)"; g.lineWidth = 2;
  for (const f of [-0.5, 0, 0.5]) {
    g.beginPath(); g.ellipse(x, y, Math.abs(r * 0.82 * f) + 2, r, 0, 0, Math.PI * 2); g.stroke();
  }
  rect(g, x - r * 0.4, y - r - 5, r * 0.8, 7, "#8a3b2e");
  line(g, x, y + r, x, y + r + 13, "#ffc94d", 3);
  circ(g, x, y + r + 16, 3.4, "#ffc94d");
}
function stall(g, x, y, w, awningA, awningB, counter) {
  rect(g, x + 8, y, 9, 150, "#6b4a2f"); rect(g, x + w - 17, y, 9, 150, "#6b4a2f");
  // striped awning with scalloped edge
  for (let i = 0; i < 8; i++) {
    const sx = x - 8 + (i * (w + 16)) / 8;
    poly(g, [[sx, y + 34], [sx + (w + 16) / 8, y + 34], [sx + (w + 16) / 8 - 5, y - 26], [sx + 5, y - 26]],
      i % 2 === 0 ? awningA : awningB);
    circ(g, sx + (w + 16) / 16, y + 36, (w + 16) / 16, i % 2 === 0 ? awningA : awningB);
  }
  rrect(g, x, y + 96, w, 58, 6, counter);
  rect(g, x, y + 88, w, 12, "#9a6a3d");
}
function paintMarket(g, A) {
  skyGrad(g, "#141a3d", "#3d2c5e", 360);
  // stars
  const starPts = [[40, 50], [120, 30], [210, 66], [300, 36], [392, 58], [470, 30], [600, 130], [70, 120], [330, 96], [440, 110]];
  for (const [x, y] of starPts) star(g, x, y, 6, "#ffe9a8");
  // crescent moon (flips when altered)
  circ(g, 562, 68, 30, "#ffeeb8");
  circ(g, A ? 546 : 578, 58, 26, "#1b2049");
  // rooftops behind the stalls
  poly(g, [[0, 250], [0, 190], [90, 150], [190, 190], [190, 250]], "#232a52");
  poly(g, [[430, 250], [430, 180], [530, 138], [640, 182], [640, 250]], "#1e2549");
  for (const [x, y] of [[52, 206], [112, 196], [486, 196], [566, 186]]) rrect(g, x, y, 22, 26, 3, "#ffd97a");
  // string lights
  g.strokeStyle = "rgba(255,220,150,0.65)"; g.lineWidth = 2.2;
  g.beginPath(); g.moveTo(0, 96); g.quadraticCurveTo(320, 176, 640, 92); g.stroke();
  const bulbCols = ["#ffd94d", "#ff8a9e", "#4dd8c2", "#ffb52e"];
  for (let i = 0; i < 13; i++) {
    const t = (i + 0.5) / 13;
    const x = 640 * t, y = 96 + (92 - 96) * t + 2 * 78 * t * (1 - t);
    circ(g, x, y + 7, 9, "rgba(255,205,90,0.30)");
    circ(g, x, y + 7, 4.6, bulbCols[i % 4]);
  }
  // big lanterns (one turns green)
  lantern(g, 84, 128, 24, "#ff5c5c");
  lantern(g, 212, 118, 25, A ? "#37c978" : "#ffb52e");
  lantern(g, 452, 122, 24, "#ff7ab8");
  lantern(g, 590, 160, 20, "#ff8a2a");
  // ground
  rect(g, 0, 392, W, H - 392, "#2c2447");
  for (let i = 0; i < 9; i++) ell(g, 44 + i * 74, 430 + (i % 2) * 26, 34, 9, "rgba(255,205,120,0.13)");
  // left stall (awning stripes vanish)
  stall(g, 34, 216, 208, "#e8483f", A ? "#e8483f" : "#fff3d6", "#7a4a6b");
  // fruit piles on the left counter
  for (const [cx, col] of [[78, "#ff8a2a"], [138, "#e8483f"], [196, "#ffd94d"]]) {
    poly(g, [[cx - 30, 316], [cx + 30, 316], [cx + 22, 338], [cx - 22, 338]], "#9a6a3d");
    for (const [dx, dy] of [[-16, 308], [0, 302], [16, 308], [-8, 316], [9, 316]]) circ(g, cx + dx, dy, 10, col);
  }
  // noodle stall centre-right with sign (star becomes moon)
  stall(g, 318, 226, 196, "#2e9ec4", "#fff3d6", "#5b4a7d");
  rrect(g, 368, 168, 72, 62, 9, "#fff3d6");
  ring(g, 404, 199, 30, "#c94f3d", 4);
  if (!A) star(g, 404, 200, 19, "#f5a623");
  else { circ(g, 404, 200, 16, "#f5a623"); circ(g, 413, 193, 13, "#fff3d6"); }
  // steaming noodle pot + bowls
  rrect(g, 348, 292, 62, 34, 8, "#8496ab"); ell(g, 379, 293, 31, 8, "#ffb52e");
  g.strokeStyle = "rgba(255,255,255,0.8)"; g.lineWidth = 4.4; g.lineCap = "round";
  for (const sx of [364, 380, 396]) {
    g.beginPath(); g.moveTo(sx, 282); g.quadraticCurveTo(sx - 8, 268, sx, 254); g.stroke();
  }
  for (const bx of [442, 482]) {
    poly(g, [[bx - 19, 312], [bx + 19, 312], [bx + 12, 330], [bx - 12, 330]], "#ffffff");
    ell(g, bx, 312, 19, 5, "#ffb52e");
    line(g, bx + 6, 310, bx + 22, 290, "#8a5a33", 3.4);
    line(g, bx + 12, 312, bx + 28, 294, "#8a5a33", 3.4);
  }
  // balloon seller's bunch at right (one balloon vanishes)
  line(g, 548, 392, 526, 286, "rgba(255,255,255,0.75)", 2);
  line(g, 548, 392, 562, 272, "rgba(255,255,255,0.75)", 2);
  line(g, 548, 392, 596, 300, "rgba(255,255,255,0.75)", 2);
  if (!A) { ell(g, 526, 252, 24, 30, "#ff5c8a"); ell(g, 518, 240, 8, 12, "rgba(255,255,255,0.55)", -0.4); }
  ell(g, 564, 240, 24, 30, "#4dd8c2"); ell(g, 556, 228, 8, 12, "rgba(255,255,255,0.55)", -0.4);
  ell(g, 600, 272, 22, 27, "#ffc94d"); ell(g, 593, 261, 7, 10, "rgba(255,255,255,0.55)", -0.4);
  // crates in front (oranges become apples)
  const crate = (x, y, fruit, leafy) => {
    rrect(g, x, y, 92, 52, 5, "#9a6a3d");
    line(g, x, y + 17, x + 92, y + 17, "#7a5230", 3); line(g, x, y + 35, x + 92, y + 35, "#7a5230", 3);
    for (let i = 0; i < 4; i++) {
      circ(g, x + 16 + i * 21, y - 4, 12, fruit);
      if (leafy) ell(g, x + 22 + i * 21, y - 17, 7, 4, "#57b95e", -0.5);
    }
  };
  crate(252, 398, A ? "#d81b3a" : "#ff8a2a", A);
  crate(88, 412, "#a5d84d", true);
  crate(452, 414, "#c39bff", false);
  // cat watching from a crate + paper fans stall edge
  ell(g, 596, 392, 26, 15, "#3d3555");
  circ(g, 574, 380, 14, "#3d3555");
  poly(g, [[564, 372], [562, 356], [574, 366]], "#3d3555");
  poly(g, [[580, 368], [588, 354], [590, 372]], "#3d3555");
  circ(g, 570, 380, 2.4, "#ffd94d"); circ(g, 580, 380, 2.4, "#ffd94d");
  g.strokeStyle = "#3d3555"; g.lineWidth = 8; g.lineCap = "round";
  g.beginPath(); g.moveTo(620, 390); g.quadraticCurveTo(638, 372, 630, 350); g.stroke();
}

/* ---------------- Case 5: Orbital Greenhouse ---------------- */
function paintOrbit(g, A) {
  skyGrad(g, "#0b1030", "#1d2a5e", H);
  // stars (one bright star winks out)
  const pts = [[36, 44], [96, 120], [140, 40], [250, 52], [330, 34], [410, 66], [600, 44], [60, 196], [612, 180], [286, 110]];
  for (const [x, y] of pts) { circ(g, x, y, 2.6, "#ffffff"); }
  if (!A) star(g, 182, 78, 13, "#ffe9a8");
  else circ(g, 182, 78, 2.2, "rgba(255,255,255,0.5)");
  star(g, 368, 96, 9, "#cfe6ff"); star(g, 84, 84, 8, "#ffe9a8");
  // planet with ring (ring vanishes)
  if (!A) {
    g.strokeStyle = "#e8c87a"; g.lineWidth = 9;
    g.beginPath(); g.ellipse(522, 96, 74, 20, -0.28, 0, Math.PI * 2); g.stroke();
  }
  circ(g, 522, 96, 42, "#e88a5c");
  ell(g, 506, 82, 22, 10, "#f2a878", -0.3);
  ell(g, 540, 112, 18, 8, "#d87448", -0.2);
  ell(g, 516, 118, 12, 6, "#f2c078", 0.2);
  if (!A) {
    g.strokeStyle = "#f2d79a"; g.lineWidth = 9;
    g.beginPath(); g.ellipse(522, 96, 74, 20, -0.28, Math.PI * 0.06, Math.PI * 0.94); g.stroke();
  }
  // station window frame + floor
  ring(g, 320, 238, 238, "rgba(140,170,210,0.35)", 10);
  rect(g, 0, 398, W, H - 398, "#2a3358");
  for (let x = 0; x < W; x += 80) line(g, x, 398, x - 26, H, "rgba(140,170,210,0.35)", 3);
  ell(g, 320, 420, 280, 26, "rgba(120,220,190,0.12)");
  // pipe run with valve wheel (wheel colour changes)
  line(g, 40, 182, 300, 182, "#5b7ba6", 16);
  line(g, 40, 176, 300, 176, "#8496c4", 5);
  line(g, 300, 182, 300, 300, "#5b7ba6", 16);
  ring(g, 232, 182, 24, A ? "#37c978" : "#e8483f", 8);
  line(g, 208, 182, 256, 182, A ? "#37c978" : "#e8483f", 6);
  line(g, 232, 158, 232, 206, A ? "#37c978" : "#e8483f", 6);
  circ(g, 232, 182, 7, "#d7e6f2");
  // control panel (one light changes)
  rrect(g, 44, 244, 128, 118, 12, "#33406e");
  rrect(g, 58, 258, 100, 44, 7, "#12202e");
  g.strokeStyle = "#4dd8c2"; g.lineWidth = 3;
  g.beginPath(); g.moveTo(64, 288);
  for (let i = 0; i <= 6; i++) g.lineTo(64 + i * 15, 288 - [4, 18, 9, 24, 12, 20, 8][i]);
  g.stroke();
  const lights = ["#37c978", "#ffd94d", "#6fa8ff", "#ff7ab8"];
  lights.forEach((c, i) => circ(g, 70 + i * 26, 322, 8, i === 1 && A ? "#ff3d5e" : c));
  circ(g, 108, 302, 0.1, "rgba(0,0,0,0)");
  for (let i = 0; i < 4; i++) rrect(g, 60 + i * 27, 338, 18, 12, 3, "#5b7ba6");
  // hanging planters
  for (const [x, y] of [[150, 128], [408, 150], [96, 236]]) {
    line(g, x, 0, x, y - 16, "rgba(200,220,255,0.6)", 2.4);
    poly(g, [[x - 24, y], [x + 24, y], [x + 15, y + 26], [x - 15, y + 26]], "#c95f3d");
    circ(g, x - 14, y - 10, 15, "#3f9e4d"); circ(g, x + 13, y - 12, 16, "#57b95e"); circ(g, x, y - 22, 15, "#2e7d5b");
    circ(g, x - 8, y - 16, 4.6, "#ff9ecf"); circ(g, x + 12, y - 6, 4.6, "#ffd94d");
  }
  // grow shelves with seedlings
  for (const sy of [252, 322]) {
    rect(g, 196, sy + 44, 150, 9, "#5b7ba6");
    line(g, 206, sy + 30, 336, sy + 30, "#ffe9a8", 5);
    for (let i = 0; i < 4; i++) {
      const x = 216 + i * 38;
      poly(g, [[x - 12, sy + 22], [x + 12, sy + 22], [x + 8, sy + 44], [x - 8, sy + 44]], "#e87aa5");
      ell(g, x - 7, sy + 14, 9, 5, "#57b95e", -0.6);
      ell(g, x + 7, sy + 14, 9, 5, "#3f9e4d", 0.6);
      line(g, x, sy + 22, x, sy + 12, "#2e7d5b", 3);
    }
  }
  // robot gardener (antenna ball colour)
  ell(g, 322, 428, 56, 12, "rgba(0,0,0,0.3)");
  rrect(g, 282, 344, 80, 66, 18, "#d7e6f2");
  rrect(g, 296, 362, 52, 30, 8, "#12202e");
  circ(g, 312, 377, 6, "#4dd8c2"); circ(g, 334, 377, 6, "#4dd8c2");
  g.strokeStyle = "#4dd8c2"; g.lineWidth = 3;
  g.beginPath(); g.arc(323, 384, 9, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
  line(g, 322, 344, 322, 318, "#8496ab", 5);
  circ(g, 322, 310, 11, A ? "#ff5c8a" : "#ffd94d");
  circ(g, 318, 306, 3.6, "rgba(255,255,255,0.8)");
  g.strokeStyle = "#8496ab"; g.lineWidth = 11; g.lineCap = "round";
  g.beginPath(); g.moveTo(284, 366); g.quadraticCurveTo(252, 386, 244, 414); g.stroke();
  g.beginPath(); g.moveTo(360, 366); g.quadraticCurveTo(392, 350, 404, 326); g.stroke();
  circ(g, 406, 322, 10, "#5b7ba6");
  rrect(g, 302, 410, 40, 16, 7, "#5b7ba6");
  circ(g, 322, 432, 13, "#3d4450"); circ(g, 322, 432, 6, "#8496ab");
  circ(g, 322, 336, 0.1, "rgba(0,0,0,0)");
  // big alien bloom (colour changes)
  poly(g, [[438, 428], [506, 428], [492, 372], [452, 372]], "#7a4a9e");
  line(g, 472, 376, 472, 344, "#2e7d5b", 7);
  ell(g, 448, 366, 20, 10, "#3f9e4d", -0.6); ell(g, 498, 362, 20, 10, "#57b95e", 0.6);
  const bloom = A ? "#ffb52e" : "#ff7ab8";
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ell(g, 472 + Math.cos(a) * 27, 330 + Math.sin(a) * 27, 17, 11, bloom, a);
  }
  circ(g, 472, 330, 16, "#fff3b0"); circ(g, 472, 330, 8, "#f5a623");
  // spare helmet on a stand (visor darkens)
  rect(g, 556, 352, 10, 58, "#5b7ba6"); ell(g, 561, 414, 34, 8, "#33406e");
  circ(g, 561, 306, 42, "#eef4fa");
  ell(g, 561, 308, 30, 26, A ? "#12202e" : "#7fd4f2");
  if (!A) ell(g, 548, 296, 12, 7, "rgba(255,255,255,0.75)", -0.5);
  rrect(g, 532, 338, 58, 14, 6, "#c94f3d");
  circ(g, 596, 286, 7, "#ffd94d");
  // watering drone
  ell(g, 470, 210, 26, 15, "#d7e6f2");
  circ(g, 470, 206, 8, "#12202e"); circ(g, 470, 206, 3.6, "#4dd8c2");
  line(g, 446, 198, 424, 186, "#8496ab", 5); line(g, 494, 198, 516, 186, "#8496ab", 5);
  ell(g, 420, 184, 18, 5, "rgba(200,220,255,0.7)"); ell(g, 520, 184, 18, 5, "rgba(200,220,255,0.7)");
  g.fillStyle = "rgba(127,212,242,0.85)";
  for (const [x, y] of [[458, 238], [470, 252], [482, 238], [464, 268], [478, 268]]) circ(g, x, y, 3.4, "rgba(127,212,242,0.85)");
}

/* ---------------- Case 6: Snowy Village ---------------- */
function paintSnow(g, A) {
  skyGrad(g, "#1d2a5e", "#5b7ba6", 340);
  const pts = [[150, 40], [240, 78], [330, 36], [430, 64], [540, 40], [600, 110], [200, 130], [470, 130]];
  for (const [x, y] of pts) star(g, x, y, 6, "#ffffff");
  circ(g, 566, 66, 27, "#fff6df"); circ(g, 554, 58, 23, "#26336b");
  // comet appears when altered
  if (A) {
    const grad = g.createLinearGradient(96, 66, 196, 116);
    grad.addColorStop(0, "rgba(255,255,255,0.95)"); grad.addColorStop(1, "rgba(127,212,242,0)");
    g.strokeStyle = grad; g.lineWidth = 11; g.lineCap = "round";
    g.beginPath(); g.moveTo(96, 66); g.lineTo(192, 114); g.stroke();
    circ(g, 92, 64, 13, "#ffffff"); circ(g, 92, 64, 20, "rgba(190,230,255,0.4)");
  }
  // snowy hills
  ell(g, 110, 372, 280, 120, "#dcecfa");
  ell(g, 540, 386, 300, 128, "#cfe4f7");
  rect(g, 0, 392, W, H - 392, "#eaf4fd");
  ell(g, 320, 478, 360, 44, "#f6fbff");
  // houses (one chimney stops smoking, one window darkens)
  const house = (x, y, w, h, wall, roof, smoke, darkWindow) => {
    rect(g, x + w - 30, y - h * 0.52 - 26, 18, 34, "#8a5a45");
    if (smoke) {
      circ(g, x + w - 20, y - h * 0.52 - 40, 10, "rgba(255,255,255,0.85)");
      circ(g, x + w - 10, y - h * 0.52 - 58, 13, "rgba(255,255,255,0.7)");
      circ(g, x + w + 4, y - h * 0.52 - 78, 16, "rgba(255,255,255,0.5)");
    }
    rect(g, x, y, w, h, wall);
    poly(g, [[x - 12, y + 6], [x + w + 12, y + 6], [x + w / 2, y - h * 0.55]], roof);
    poly(g, [[x - 12, y + 6], [x + w / 2, y - h * 0.55], [x + w / 2 + 16, y - h * 0.55 + 13], [x + 8, y + 10]], "#ffffff");
    rrect(g, x + w / 2 - 12, y + h - 46, 24, 46, 5, "#6b4a2f");
    ring(g, x + w / 2, y + h - 56, 10, "#2e7d5b", 6);
    circ(g, x + w / 2, y + h - 46, 3.6, "#e8483f");
    rrect(g, x + 13, y + 18, 22, 22, 3, darkWindow ? "#33406e" : "#ffd97a");
    rrect(g, x + w - 35, y + 18, 22, 22, 3, "#ffd97a");
    line(g, x + 24, y + 18, x + 24, y + 40, "#8a6a45", 2.6);
    line(g, x + w - 24, y + 18, x + w - 24, y + 40, "#8a6a45", 2.6);
  };
  house(118, 262, 104, 84, "#ffe4ec", "#8a3b5e", !A, false);
  house(262, 244, 118, 96, "#dff0ff", "#33506b", true, A);
  house(424, 268, 96, 78, "#fff1d6", "#7a4a21", true, false);
  // pine trees (left one gains ornaments)
  pineTree(g, 64, 402, 1.15, "#5b4030", "#1f6b4a");
  pineTree(g, 232, 386, 0.8, "#5b4030", "#2e7d5b");
  pineTree(g, 556, 378, 0.9, "#5b4030", "#1f6b4a");
  ell(g, 64, 292, 26, 9, "#ffffff"); ell(g, 556, 292, 22, 8, "#ffffff");
  if (A) {
    for (const [x, y] of [[48, 330], [80, 338], [64, 306], [42, 362], [88, 366], [64, 384]]) {
      circ(g, x, y, 6.5, "#ffd94d"); circ(g, x - 2, y - 2, 2.2, "#fff3b0");
    }
    star(g, 64, 252, 11, "#ffd94d");
  }
  // frozen pond with a skater's trail
  ell(g, 196, 442, 118, 30, "#bfe2f7");
  ell(g, 196, 440, 96, 22, "#d8f0fd");
  g.strokeStyle = "rgba(90,150,200,0.65)"; g.lineWidth = 2.6;
  g.beginPath(); g.ellipse(196, 442, 58, 14, 0, 0.3, Math.PI * 1.5); g.stroke();
  // snowman (scarf changes colour)
  ell(g, 486, 448, 52, 13, "rgba(140,180,220,0.4)");
  circ(g, 486, 412, 36, "#ffffff");
  circ(g, 486, 356, 27, "#ffffff");
  circ(g, 486, 312, 20, "#ffffff");
  circ(g, 479, 308, 3, "#2b2118"); circ(g, 493, 308, 3, "#2b2118");
  poly(g, [[486, 314], [486, 320], [508, 318]], "#ff8a2a");
  g.strokeStyle = "#2b2118"; g.lineWidth = 2.4;
  g.beginPath(); g.arc(486, 320, 9, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke();
  rrect(g, 464, 330, 44, 13, 6, A ? "#2e9ec4" : "#e8483f");
  rrect(g, 496, 340, 13, 34, 5, A ? "#2e9ec4" : "#e8483f");
  circ(g, 486, 362, 4, "#2b2118"); circ(g, 486, 380, 4, "#2b2118"); circ(g, 486, 410, 4.4, "#2b2118");
  line(g, 462, 356, 420, 330, "#6b4a2f", 5); line(g, 434, 340, 424, 322, "#6b4a2f", 4);
  line(g, 510, 356, 548, 334, "#6b4a2f", 5); line(g, 536, 342, 548, 324, "#6b4a2f", 4);
  rrect(g, 466, 282, 40, 9, 4, "#2b2118"); rrect(g, 474, 256, 24, 28, 4, "#2b2118");
  rect(g, 474, 276, 24, 7, "#e8483f");
  // sled (repainted teal)
  const sled = A ? "#1fa8a0" : "#e8483f";
  g.strokeStyle = "#8a6a45"; g.lineWidth = 5; g.lineCap = "round";
  g.beginPath(); g.moveTo(326, 436); g.lineTo(428, 436); g.quadraticCurveTo(448, 436, 444, 420); g.stroke();
  line(g, 344, 436, 344, 418, "#8a6a45", 5); line(g, 410, 436, 410, 418, "#8a6a45", 5);
  for (let i = 0; i < 4; i++) rrect(g, 330 + i * 4, 402 + i * 5, 104 - i * 8, 8, 4, sled);
  line(g, 436, 408, 466, 428, "#c94f3d", 3.4);
  rrect(g, 352, 378, 34, 26, 5, "#c95f3d");
  line(g, 369, 378, 369, 404, "#ffd94d", 5); line(g, 352, 391, 386, 391, "#ffd94d", 5);
  // street lamp (goes out)
  rect(g, 560, 318, 8, 96, "#2b3550");
  line(g, 564, 320, 564, 300, "#2b3550", 7);
  if (!A) circ(g, 564, 292, 26, "rgba(255,217,122,0.4)");
  circ(g, 564, 292, 14, A ? "#5b6b7d" : "#ffe9a8");
  poly(g, [[546, 284], [582, 284], [564, 264]], "#2b3550");
  ell(g, 564, 418, 30, 8, "rgba(140,180,220,0.4)");
  // second lamp still lit, footprints, falling snow
  rect(g, 96, 330, 7, 80, "#2b3550");
  circ(g, 100, 318, 20, "rgba(255,217,122,0.35)");
  circ(g, 100, 318, 11, "#ffe9a8");
  poly(g, [[85, 312], [115, 312], [100, 296]], "#2b3550");
  g.fillStyle = "rgba(140,180,220,0.55)";
  for (let i = 0; i < 6; i++) ell(g, 300 + i * 26, 452 + (i % 2) * 9, 8, 4, "rgba(140,180,220,0.55)", 0.4);
  g.fillStyle = "rgba(255,255,255,0.9)";
  let n = 12345;
  const rnd = () => { n = (n * 16807) % 2147483647; return n / 2147483647; };
  for (let i = 0; i < 90; i++) circ(g, rnd() * W, rnd() * 400, 1.6 + rnd() * 2.2, "rgba(255,255,255,0.85)");
}

const PAINTERS = {
  harbor: paintHarbor,
  garden: paintGarden,
  kitchen: paintKitchen,
  market: paintMarket,
  orbit: paintOrbit,
  snow: paintSnow,
};

/** Paint one panel of a scene. `altered` applies the differences. */
export function paintScene(ctx, sceneId, altered) {
  ctx.save();
  ctx.clearRect(0, 0, W, H);
  PAINTERS[sceneId](ctx, altered);
  ctx.restore();
}
