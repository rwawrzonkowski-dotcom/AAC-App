// The model "critter": a small friendly animal that lands on a button in Model mode.
//
// This file knows what the settings can be (animals, colors, accessories, sizes,
// arrivals), how to check them (used when a backup is restored), and how to build
// the picture of one critter. Nothing here touches the board or the network: the
// drawings are ordinary SVG files in images/critters/ that the app caches.
//
// A learner's settings (profile.model) look like this:
//   { style: "ring" | "critter" | "both",   // what Model mode shows on each step
//     ringOpacity: 0..100, critterOpacity: 0..100,   // in steps of 5
//     animal, color, accessory, size, arrival }
// A learner's own picture (if any) is stored like a button photo under the key "critter".

// The Chicago critters (Beta 3.31). Dibs the pigeon is the default and also gives adults tips (js/dibs.js).
// Beta 3.54: Punch the snow monkey, a tribute to Punch (2025-2026), with his stuffed friend.
// Beta 3.55: Ellester, five squirrels in one yellow ball gown.
export const ANIMALS = ["dibs", "chance", "ivy", "hiram", "monty", "sue", "train", "punch", "ellester"];
export const CRITTER_INFO = {
  dibs:   { name: "Dibs",   story: "A Chicago pigeon. Dibs on the parking spot!" },
  chance: { name: "Chance", story: "Chance the Snapper, the Humboldt Park alligator." },
  ivy:    { name: "Ivy",    story: "A Chicago goose, like the one that nested at Wrigley Field." },
  hiram:  { name: "Hiram",  story: "A bulldog in a burgundy sweater, for Hiram H. Belding Elementary." },
  monty:  { name: "Monty",  story: "Monty and Rose, the Montrose Beach piping plovers." },
  sue:    { name: "Sue",    story: "Sue the T. rex, the Field Museum's famous skeleton." },
  train:  { name: "The L",  story: "Chicago's L train. Doors closing!" },
  punch:  { name: "Punch",  story: "A snow monkey who hugs his stuffed friend. Snow monkeys live at Lincoln Park Zoo too." },
  ellester: { name: "Ellester", story: "Five squirrels in one dress. They dance, sing and bake!" },
};
// Names that are trademarks get a ™ in the picker (Beta 3.52, 3.55).
export const TM_NAMES = ["dibs", "ellester"];
export const isEllester = (animal) => animal === "ellester";
export const ELLESTER_COSTUMES = ["none", "bake"];
// Punch wears no costume: his choice is which stuffed friend he hugs (the orange ape first, like the real Punch's).
export const PLUSHES = ["plush-ape", "plush-bear", "plush-bunny", "plush-pigeon"];
export const isPunch = (animal) => animal === "punch";
// The L (Beta 3.32) wears no costume: its "costume" choice is which L line it runs on, which colors its sign and stripe.
export const LINES = [
  { id: "line-red",    name: "Red Line",    value: "#c60c30", line: "Red Line: Howard to 95th/Dan Ryan." },
  { id: "line-blue",   name: "Blue Line",   value: "#00a1de", line: "Blue Line: O'Hare to Forest Park." },
  { id: "line-brown",  name: "Brown Line",  value: "#62361b", line: "Brown Line: Kimball to the Loop." },
  { id: "line-green",  name: "Green Line",  value: "#009b3a", line: "Green Line: Harlem/Lake to Ashland/63rd and Cottage Grove." },
  { id: "line-orange", name: "Orange Line", value: "#f9461c", line: "Orange Line: Midway to the Loop." },
  { id: "line-purple", name: "Purple Line", value: "#522398", line: "Purple Line: Linden to Howard." },
  { id: "line-pink",   name: "Pink Line",   value: "#e27ea6", line: "Pink Line: 54th/Cermak to the Loop." },
  { id: "line-yellow", name: "Yellow Line", value: "#f9e300", line: "Yellow Line: Dempster-Skokie to Howard." },
];
export const isTrain = (animal) => animal === "train";
/** The costume choices for a critter: the L lines for the L, the costumes for everyone else. */
export const costumesFor = (animal) => (isTrain(animal) ? LINES.map((l) => l.id) : isPunch(animal) ? PLUSHES : isEllester(animal) ? ELLESTER_COSTUMES : ACCESSORIES);
/** A costume's (or L line's) name and its little comment. */
export const costumeInfo = (id) => { const l = LINES.find((x) => x.id === id); return l ? { name: l.name, line: l.line } : COSTUME_INFO[id] || COSTUME_INFO.none; };
const lineColor = (id) => (LINES.find((x) => x.id === id) || LINES[0]).value;
// Costumes. "line" is the little comment shown when an adult picks it.
export const ACCESSORIES = ["none", "horns", "cap-blue", "cap-black", "football", "stick", "scarf"];
export const COSTUME_INFO = {
  none:        { name: "No costume" },
  horns:       { name: "Bull horns",          line: "Red bull horns for basketball season." },
  "cap-blue":  { name: "Blue cap",            line: "A blue baseball cap for the North Side." },
  "cap-black": { name: "Black cap",           line: "A black baseball cap for the South Side." },
  football:    { name: "Football",            line: "A blue and orange football." },
  stick:       { name: "Hockey stick",        line: "A red and black hockey stick." },
  scarf:       { name: "Myrtle & gold scarf", line: "Feeling fearless and bold!" },
  "plush-ape":    { name: "Orange ape",  line: "His very first stuffed friend." },
  "plush-bear":   { name: "Teddy bear",  line: "A soft teddy bear to hug." },
  "plush-bunny":  { name: "Bunny",       line: "A floppy-eared bunny." },
  "plush-pigeon": { name: "Little Dibs", line: "A plush Dibs. Best friends!" },
  bake:        { name: "Baking",              line: "Whisk, oven mitt and a puff of flour!" },
};
// Extras (Beta 3.55): square glasses and holiday and winter wear, for every critter, worn along with the costume.
// A hat from Extras is worn instead of a costume hat (caps, horns); mittens are left off when the critter holds something.
export const EXTRAS = ["none", "glasses", "santa", "antlers", "sweater", "winter"];
export const EXTRA_INFO = {
  none:    { name: "None" },
  glasses: { name: "Square glasses",  line: "Big square glasses. Looking sharp!" },
  santa:   { name: "Santa hat",       line: "Ho ho ho!" },
  antlers: { name: "Reindeer antlers", line: "Ready to pull the sleigh." },
  sweater: { name: "Holiday sweater", line: "Cozy and festive." },
  winter:  { name: "Beanie and mittens", line: "Bundled up for a Chicago winter." },
};
/** The extras a critter can wear: the L (no face, no body) only wears a hat or antlers on its roof. */
export const extrasFor = (animal) => (isTrain(animal) ? ["none", "santa", "antlers"] : EXTRAS);
const HEAD_EXTRA = { santa: "santa", antlers: "antlers", winter: "beanie" };
// Old choices (before Beta 3.31) -> the new critter or costume.
const OLD_ANIMAL = { puppy: "hiram", owl: "monty", frog: "chance", kitten: "dibs", bunny: "dibs" };
const OLD_ACCESSORY = { hat: "cap-blue", bow: "scarf", glasses: "none" };
/** Sue is a skeleton: she always keeps her bone color. */
export const recolorable = (animal) => animal !== "sue" && animal !== "train";
export const STYLES = ["ring", "critter", "both"];
export const SIZES = ["small", "medium", "large"];
export const ARRIVALS = ["hop", "peek", "appear"];

// "natural" (the default, Beta 3.31) = the critter's own colors; or one of eight friendly body colors.
export const NATURAL = "natural";
export const COLORS = [
  { name: "Orange", value: "#f5a04a" },
  { name: "Brown",  value: "#b98760" },
  { name: "Gray",   value: "#aab4be" },
  { name: "Blue",   value: "#6bb7f0" },
  { name: "Green",  value: "#7cc576" },
  { name: "Pink",   value: "#f58fb4" },
  { name: "Purple", value: "#a98be8" },
  { name: "Yellow", value: "#f7d44a" },
];

// The critter's height and width, as a share of the shorter side of the button.
export const SIZE_PCT = { small: 0.45, medium: 0.65, large: 0.85 };

// Where the critter sits inside a button: centered across, and centered in the picture part
// (the top 66% of the button, the same share js/board.js gives the picture), so the word under
// the picture stays readable for the small and medium sizes. A large critter overlaps it a little.
export const critterTop = (cellHeight, side) => Math.max(0, Math.round((cellHeight * 0.66 - side) / 2));

// Model a sentence (Beta 3.15): how long each step of the model takes.
export const MODEL_SPEEDS = ["slow", "medium", "fast"];
export const MODEL_STEP_MS = { slow: 1400, medium: 950, fast: 600 };

export const DEFAULT_MODEL = {
  style: "ring", ringOpacity: 100, critterOpacity: 100,
  animal: "dibs", color: NATURAL, accessory: "none", extra: "none", size: "medium", arrival: "hop",
  speed: "medium",            // Beta 3.15: how fast "Model a sentence" moves (slow / medium / fast)
};

// Where each costume sits on each critter, in the critter's 100 x 100 drawing: x, y = where the costume's anchor point goes,
// s = its size (1 = the whole 100 x 100 costume drawing), r = tilt in degrees. Costume drawings are 100 x 100 too; their anchor
// point is (50, 62) for hats and horns (the brim), (50, 50) for the scarf, the football's near end (30, 52) and the stick's grip near its top (62, 20).
// Beta 3.39 geometry pass: hats sit above the eyes (never over them), held things are gripped by a small "hand" drawn ON TOP of them,
// costume outlines are as thick as the critter's own, and the picture has room above the head so tall hats and horns are not cut off.
const ANCHORS = {
  dibs:   { hat: [50, 15, 0.6, -6],   scarf: [50, 54, 0.56, 0],  hand: [80, 76, 0.34, -20] },
  chance: { hat: [50, 11, 0.52, -4],  scarf: [50, 56, 0.6, 0],   hand: [77, 74, 0.34, -20] },
  ivy:    { hat: [48, 13, 0.32, -12], scarf: [42, 46, 0.3, -8],  hand: [76, 72, 0.3, -20] },
  hiram:  { hat: [50, 21, 0.66, -5],  scarf: [50, 63, 0.6, 0],   hand: [80, 76, 0.34, -20] },
  monty:  { hat: [47, 26, 0.48, -8],  scarf: [48, 56, 0.5, 0],   hand: [74, 70, 0.3, -20] },
  sue:    { hat: [37, 10, 0.5, -10],  scarf: [54, 47, 0.34, 28], hand: [29, 63, 0.28, -20] },
  // Beta 3.55: hat spots for the Extras on Punch, Ellester and the L (they wear no costume hats).
  punch:    { hat: [50, 14, 0.62, -5] },
  ellester: { hat: [50, 15, 0.5, -6] },
  train:    { hat: [50, 15, 0.6, -4] },
};
// Square glasses (Beta 3.55): the middle of each lens and half a lens's width. Ivy, Monty and Sue face sideways: one lens and an arm.
const GLASSES = {
  dibs: [[[39.6, 30.7], [60.4, 30.7]], 8.2], chance: [[[40, 23], [60, 23]], 7.4], ivy: [[[37.6, 18]], 4.6],
  hiram: [[[38, 38], [62, 38]], 7], monty: [[[41, 37]], 5.4], sue: [[[40, 23]], 6.6],
  punch: [[[42, 36], [58, 36]], 6.8], ellester: [[[41.9, 24.4], [58.1, 24.4]], 6.3],
};
// Holiday sweater (Beta 3.55): the sweater's outline on each critter's body, and the height of its snowflake band.
const SWEATER = {
  dibs:     ["M30 57Q50 67 70 57Q76 71 70 85Q50 93 30 85Q24 71 30 57Z", 74],
  chance:   ["M28 58Q48 50 68 58Q74 73 67 88Q48 95 29 88Q22 73 28 58Z", 74],
  ivy:      ["M24 62Q38 54 52 59L54 88Q38 93 27 85Q19 74 24 62Z", 74],
  hiram:    ["M27 62Q50 53 73 62Q77 77 71 89Q50 95 29 89Q23 77 27 62Z", 76],
  monty:    ["M22 58Q36 50 50 54L53 86Q36 92 25 84Q17 72 22 58Z", 70],
  sue:      ["M37 54Q49 47 61 54Q65 64 58 74Q48 79 40 74Q33 64 37 54Z", 64],
  punch:    ["M26 60Q50 50 74 60Q78 76 72 89Q50 95 28 89Q22 76 26 60Z", 74],
  ellester: ["M39 42Q50 47 61 42Q63 51 62 58L50 64L38 58Q37 51 39 42Z", 52],
};
// Mittens (Beta 3.55): where each mitten goes (x, y, tilt). Ellester's sleeves are squirrels, so she keeps her paws bare.
const MITTENS = {
  dibs: [[20, 76, 20], [80, 76, -20]], chance: [[23, 74, 20], [77, 74, -20]], ivy: [[76, 72, -20]], hiram: [[20, 76, 20], [80, 76, -20]],
  monty: [[74, 70, -20]], sue: [[29, 63, -20]], punch: [[36.5, 83.5, 10], [63.5, 83.5, -10]],
};
// [slot, anchor x, anchor y] in each costume drawing; the stick is long, so it is drawn bigger.
const SLOT = { horns: ["hat", 50, 62], "cap-blue": ["hat", 50, 62], "cap-black": ["hat", 50, 62], football: ["hand", 30, 52], stick: ["hand", 62, 20], scarf: ["scarf", 50, 50] };
const SIZE = { stick: 1.45 };
// The stick is gripped near its top and held a little higher, so its blade stays inside the picture.
const RAISE = { stick: 18 };
// The little hand drawn over a held thing, so the critter grips it: wing tip, paw, claw (critter colors; "body" parts recolor).
const HAND = { dibs: ["#a1a8c0", true], chance: ["#5c9a4a", true], ivy: ["#7d6b58", true], hiram: ["#f4ece0", false], monty: ["#c2ad87", true], sue: ["#efe4cc", false] };
// The critter drawings are 100 x 100; the picture shows a little more (room above the head for hats and horns, and at the sides).
export const CRITTER_VIEWBOX = "-8 -16 116 116";
const OUTLINE = 2.8;
// Punch's stuffed friend: where its middle goes on Punch, and its size. His arms are drawn over it.
const PUNCH_PLUSH = [50, 73.5, 0.54];
const PUNCH_ARMS = '<g stroke="#3d3a4f" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round">' +
  '<path class="body" fill="#a8998a" d="M28 58Q17 72 25 85Q30 90 36 87L35 80Q31 80 30 76Q28 68 33 61Z"/>' +
  '<path class="body" fill="#a8998a" d="M72 58Q83 72 75 85Q70 90 64 87L65 80Q69 80 70 76Q72 68 67 61Z"/>' +
  '<ellipse cx="36.5" cy="83.5" rx="4.4" ry="3.8" fill="#c98b84"/><ellipse cx="63.5" cy="83.5" rx="4.4" ry="3.8" fill="#c98b84"/></g>';    // costume outline thickness in the critter's own units (the critters use 3)

// ---------- Checking settings (used when restoring a backup) ----------
const pick = (v, list, fallback) => (list.includes(v) ? v : fallback);
const opacity = (v, fallback) => {
  const n = typeof v === "number" && isFinite(v) ? v : fallback;
  return Math.min(100, Math.max(0, Math.round(n / 5) * 5));
};

// Turn anything (missing, old, or from a file) into a complete, valid settings object.
export function cleanModel(raw) {
  const m = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  const out = cleanFields(m);
  out.extra = pick(m.extra, extrasFor(out.animal), "none");
  out.accessory = isTrain(out.animal) ? pick(m.accessory, costumesFor("train"), LINES[0].id)
    : isPunch(out.animal) ? pick(m.accessory, PLUSHES, PLUSHES[0])
    : isEllester(out.animal) ? pick(m.accessory, ELLESTER_COSTUMES, "none")
    : pick(OLD_ACCESSORY[m.accessory] ?? m.accessory, ACCESSORIES, DEFAULT_MODEL.accessory);
  return out;
}
function cleanFields(m) {
  return {
    style: pick(m.style, STYLES, DEFAULT_MODEL.style),
    ringOpacity: opacity(m.ringOpacity, DEFAULT_MODEL.ringOpacity),
    critterOpacity: opacity(m.critterOpacity, DEFAULT_MODEL.critterOpacity),
    animal: pick(OLD_ANIMAL[m.animal] || m.animal, ANIMALS, DEFAULT_MODEL.animal),
    // A body color chosen before Beta 3.31 is kept (it now recolors the new critter); no color = the critter's own colors.
    // (The old default orange, never really chosen by most adults, becomes the new critter's own colors.)
    color: OLD_ANIMAL[m.animal] && String(m.color).toLowerCase() === "#f5a04a" ? NATURAL
      : pick(typeof m.color === "string" ? m.color.toLowerCase() : "", [NATURAL, ...COLORS.map((c) => c.value)], DEFAULT_MODEL.color),
    accessory: null,                // set just below: it depends on the critter
    size: pick(m.size, SIZES, DEFAULT_MODEL.size),
    arrival: pick(m.arrival, ARRIVALS, DEFAULT_MODEL.arrival),
    speed: pick(m.speed, MODEL_SPEEDS, "medium"),
  };
}

// ---------- The drawings ----------
const files = new Map();   // file name -> Promise of the SVG text

function loadSvg(name) {
  if (!files.has(name)) {
    const p = fetch(`images/critters/${name}.svg`).then((r) => {
      if (!r.ok) throw new Error("Could not load critter picture " + name);
      return r.text();
    });
    p.catch(() => files.delete(name));   // allow another try later
    files.set(name, p);
  }
  return files.get(name);
}

// Everything between <svg ...> and </svg>.
const inner = (svg) => (/<svg[^>]*>([\s\S]*)<\/svg>/.exec(svg) || [])[1] || "";

// Start loading all the drawings now, so a critter can appear instantly later.
export function preloadCritterArt() {
  return Promise.all([...ANIMALS, ...[...ACCESSORIES, ...PLUSHES, "bake", ...Object.values(HEAD_EXTRA)].filter((a) => a !== "none").map((a) => "acc-" + a)].map((n) => loadSvg(n))).catch(() => {});
}

// The finished SVG text for one animal with an optional accessory.
/** The L line color for a line id (for previews that build their own picture). */
export const lineColorOf = lineColor;
export async function critterSvg(animal, accessory, extra = "none") {
  animal = pick(animal, ANIMALS, DEFAULT_MODEL.animal);
  extra = pick(extra, extrasFor(animal), "none");
  let acc = "";
  const headExtra = HEAD_EXTRA[extra];
  // A hat from Extras replaces a costume hat; a costume hat stays otherwise.
  if (accessory && SLOT[accessory] && !isTrain(animal) && ANCHORS[animal][SLOT[accessory][0]] && !(headExtra && SLOT[accessory][0] === "hat")) {
    const [slot, x0, y0] = SLOT[accessory];
    let [x, y, s, r] = ANCHORS[animal][slot];
    s *= SIZE[accessory] || 1;
    y -= RAISE[accessory] || 0;
    // Outlines: the costume is drawn smaller than its own 100 x 100, so thicken its dark outlines to match the critter's.
    const art = inner(await loadSvg("acc-" + accessory))
      .replace(/stroke="#3d3a4f" stroke-width="([\d.]+)"/g, (m, w) => `stroke="#3d3a4f" stroke-width="${(OUTLINE * Number(w) / 3 / s).toFixed(2)}"`);
    acc = `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s}) translate(-${x0} -${y0})">${art}</g>`;
    if (slot === "hand") {
      const [fill, body] = HAND[animal];
      acc += `<ellipse${body ? ' class="body"' : ""} cx="${x}" cy="${y}" rx="4.6" ry="4" fill="${fill}" stroke="#3d3a4f" stroke-width="2.4"/>`;
    }
  }
  if (isPunch(animal)) {
    // Punch hugs his stuffed friend: the plush sits on his tummy and his arms (body color) wrap around it.
    const plush = PLUSHES.includes(accessory) ? accessory : PLUSHES[0];
    const [x, y, s] = PUNCH_PLUSH;
    acc = `<g transform="translate(${x} ${y}) scale(${s}) translate(-50 -50)">` +
      inner(await loadSvg("acc-" + plush)).replace(/stroke-width="([\d.]+)"/g, (m, w) => `stroke-width="${(0.8 * OUTLINE * Number(w) / 3 / s).toFixed(2)}"`) +
      `</g>` + PUNCH_ARMS;
  }
  if (isEllester(animal) && accessory === "bake") acc = inner(await loadSvg("acc-bake"));
  // Extras (Beta 3.55): the sweater goes on the body (under everything else), then glasses, a hat and mittens on top.
  const under = extra === "sweater" && SWEATER[animal] ? sweaterSvg(SWEATER[animal]) : "";
  let over = "";
  if (extra === "glasses" && GLASSES[animal]) over += glassesSvg(...GLASSES[animal]);
  if (headExtra) {
    const [x, y, s, r] = ANCHORS[animal].hat;
    const art = inner(await loadSvg("acc-" + headExtra))
      .replace(/stroke="#3d3a4f" stroke-width="([\d.]+)"/g, (m, w) => `stroke="#3d3a4f" stroke-width="${(OUTLINE * Number(w) / 3 / s).toFixed(2)}"`);
    over += `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s}) translate(-50 -62)">${art}</g>`;
  }
  const holding = SLOT[accessory] && SLOT[accessory][0] === "hand";
  if (extra === "winter" && MITTENS[animal] && !holding) over += MITTENS[animal].map(([x, y, r]) => mittenSvg(x, y, r)).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${CRITTER_VIEWBOX}" aria-hidden="true">` +
         inner(await loadSvg(animal)) + under + acc + over + `</svg>`;
}

// ---------- Extras drawn from shapes (Beta 3.55) ----------
const INK = 'stroke="#3d3a4f" stroke-linejoin="round" stroke-linecap="round"';
let sweaterCount = 0;   // each sweater on the page needs its own clip id
function sweaterSvg([d, band]) {
  const id = "voice-sweater-" + (++sweaterCount);
  let zig = `M-10 ${band}`;
  for (let x = -10; x <= 110; x += 4) zig += ` L${x + 2} ${band - 2.4} L${x + 4} ${band}`;
  let dots = "";
  for (let x = -8; x <= 108; x += 7) dots += `<circle cx="${x}" cy="${band - 7}" r="1.1"/><circle cx="${x + 3.5}" cy="${band + 7}" r="1.1"/>`;
  return `<clipPath id="${id}"><path d="${d}"/></clipPath>` +
    `<path d="${d}" fill="#c8323c"/>` +
    `<g clip-path="url(#${id})"><path d="${zig}" fill="none" stroke="#ffffff" stroke-width="1.8" stroke-linejoin="round"/>` +
    `<path d="M-10 ${band + 3.6}H110M-10 ${band - 5.8}H110" stroke="#2f8f6b" stroke-width="1.4"/><g fill="#ffffff">${dots}</g></g>` +
    `<path d="${d}" fill="none" ${INK} stroke-width="2.6"/>`;
}
function glassesSvg(lenses, h) {
  const r = h * 0.28, rect = (cx, cy, stroke, w, fill) =>
    `<rect x="${cx - h}" y="${cy - h}" width="${2 * h}" height="${2 * h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
  let out = "";
  for (const [cx, cy] of lenses) out += rect(cx, cy, "#7a5a52", 2.4, "rgba(255,255,255,.14)") + rect(cx, cy, "#f3c9b3", 1.1, "none");
  const [a, b] = lenses;
  const link = b
    ? `M${a[0] + h} ${a[1] - h * 0.45}Q${(a[0] + b[0]) / 2} ${a[1] - h * 0.8} ${b[0] - h} ${b[1] - h * 0.45}`
    : `M${a[0] + h} ${a[1] - h * 0.45}L${a[0] + h + 7} ${a[1] - h * 0.2}`;   // one lens (critter facing sideways): the arm going back
  out += `<path d="${link}" fill="none" stroke="#7a5a52" stroke-width="2.2" stroke-linecap="round"/><path d="${link}" fill="none" stroke="#f3c9b3" stroke-width="0.9" stroke-linecap="round"/>`;
  for (const [cx, cy] of lenses) out += `<path d="M${cx - h * 0.6} ${cy - h * 0.55}l${h * 0.45} -${h * 0.14}" stroke="#fff" stroke-width="1.1" stroke-linecap="round" opacity=".9"/>`;
  return out;
}
function mittenSvg(x, y, r) {
  return `<g transform="translate(${x} ${y}) rotate(${r})">` +
    `<path d="M-4.6 3Q-6.4 -3 -3 -6.6Q1.4 -8.6 3.4 -4.2L5.2 -6Q8.4 -5 6.6 -0.6Q6.4 2.6 4.6 3Z" fill="#d6283b" ${INK} stroke-width="2.2"/>` +
    `<rect x="-5.2" y="2.4" width="10.4" height="3.8" rx="1.4" fill="#ffffff" ${INK} stroke-width="2"/></g>`;
}

// Build one critter as an element, `px` pixels wide and high.
//   m         = the learner's model settings
//   customUrl = the learner's own picture (or null)
// The critter's own colors are drawn in its file; a chosen body color is the CSS variable --body on the "body" parts
// (styles.css, .recolor), so recoloring never needs a different file. With a picture of their own, the animal, color and
// accessory are not used.
export async function buildCritter(m, customUrl, px) {
  const el = document.createElement("div");
  el.className = "critter";
  el.style.width = el.style.height = px + "px";
  if (customUrl) {
    const img = document.createElement("img");
    img.className = "critter-photo";
    img.alt = "";
    img.draggable = false;
    img.src = customUrl;
    el.append(img);
  } else {
    const art = document.createElement("div");
    art.className = "critter-art";
    if (m.color !== NATURAL && recolorable(m.animal)) { art.classList.add("recolor"); el.style.setProperty("--body", m.color); }
    if (isTrain(m.animal)) el.style.setProperty("--line", lineColor(m.accessory));
    art.innerHTML = await critterSvg(m.animal, m.accessory, m.extra);   // our own files, not user text
    el.append(art);
  }
  return el;
}
