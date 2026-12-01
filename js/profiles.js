// Learner profiles. Several learners can share one iPad (e.g. in a clinic).
//
// A profile looks like this:
//   {
//     id, name, created, v: 3,
//     stage: 1..5,                      // how many words are revealed (5 = Beta 3.26; 1..3 on the 24 board)
//     gridSize: 24 | 45 | 84,           // which board this learner uses (24 = Beta 3.25: its own layout, stages 1-3)
//     words: {                          // changes to BUILT-IN words, by word id.
//       "want": { show: true|false, label: "...", spoken: "..." },   // They follow
//       "about-name": { fill: "Sam" },                               // the word to
//     },                                                             // either board.
//     cells: {                          // things an adult ADDED to an empty cell,
//       "favorites:0,0":    { custom: true, label: "dino", spoken: "dino" },      // by position;
//       "favorites:0,1@84": { custom: true, label: "Trains", opens: "x3k9a" },   // "@84" = the 84 board
//     },
//     pages: {                          // pages an adult made (opened by a "opens" cell above)
//       "x3k9a": { size: 45, name: "Trains", parent: "favorites", at: {row, col}, depth: 2 },
//     },
//     pins: {},                         // no longer used (always empty; kept so old backups still read)
//     notices: ["..."],                 // plain-language notes for the adult (shown in the adult
//                                       // menu until dismissed), e.g. a word that was moved by an upgrade
//     voice: {                          // adult menu > Voice (see js/speech.js)
//       voiceURI: "", pitch: 1.5,
//       rate: 1.05,                     // "Speed": a single word
//       sentenceRate: 0.9,              // "Sentence speed": the message bar and any phrase of 2+ words
//       pause: "off",                   // "Pause between words": off | short | medium | long
//     },
//     touch: {                          // touch supports (adult menu > Touch)
//       holdOn: false, holdSec: 0.5,    // hold to select
//       ignoreOn: false, ignoreSec: 1,  // ignore repeated taps
//       liftOff, zones, keyguard, preview, dwellOn, dwellSec   // Beta 3.20 (see DEFAULT_TOUCH)
//     },
//     model: {                          // what Model mode shows (adult menu > Model prompt)
//       style: "ring", ringOpacity: 100, critterOpacity: 100,   // see js/critters.js
//       animal, color, accessory, size, arrival
//     },
//     wordsButton: "auto",              // the top-bar Words (and Forms) buttons: "auto" (from stage 3),
//                                       // "always" or "never"  (adult menu > Vocabulary stage)
//     wordsOnly: false,                 // reading stage: no pictures at all, only large words
//     keyboardButton: "auto",           // the top-bar ABC (keyboard) button: "auto" (from stage 3),
//                                       // "always" or "never"  (adult menu > Vocabulary stage)
//     littleStrip: "auto",              // the little-word strip under the message bar (Beta 3.7): "auto" (from stage 3), "always" or "never"
//     toneWheel: "off",                 // press and hold the message bar for the tone wheel (Beta 3.16): "off" or "on" (works from stage 4)
//     toneSuggested: false,             // the end of a session already suggested turning the tone wheel on
//     cameraButton: "auto",             // the top-bar camera button (hold 1 s: quick scene): "auto" (from stage 3), "always" or "never"
//     matchStrictness: "medium",        // Scenes > My things: "low" | "medium" | "high" (js/things.js)
//     speakLetters: false,              // the keyboard says each letter as it is typed
//     letterMode: "names",              // what it says (Beta 3.28): "names" ("bee") or "sounds" ("buh")
//     wordPredict: false,               // three word guesses above the keyboard (Beta 3.28)
//     stageRule: { mode: "percent"|"words", pct, words: { stage: [ids] }, days, weeks }   // next-stage rule (Beta 3.22, js/stagerule.js)
//     scan: { mode: "off"|"one"|"two", speed, loops, screen, cues }   // Switch scanning (Beta 3.21, js/scan.js)
//     access: { theme, font, labelSize, ... }  // Accessibility (Beta 3.18): the child screen's look and listener helps (js/access.js)
//     wordDial: {                       // press-and-hold word-forms dial (beta; adult menu > Vocabulary stage)
//       mode: "auto",                   //   "auto" (from stage 3), "always" or "never"
//       holdSec: 0.5,                   //   how long to hold a word before the dial opens (0.3 to 1.0)
//       markers: true,                  //   little pictures on the form chips (turn off for readers)
//     },
//   }
// Cell keys are "<page>:<row>,<col>" (+ "@84" on the 84 board). Positions are
// permanent, so a key always means the same place on the board. See js/migrate.js
// for why built-in words are stored by id instead.
//
// Profiles live in IndexedDB; photos are stored as Blobs. A photo's key is either
// "w:<word id>" (a built-in word's photo, follows the word) or a cell key (a photo on
// something the adult added). The one other key is "critter": the learner's own picture
// for the model critter (adult menu > Model prompt).
// Only tiny things (which learner is current) go in localStorage.
import * as db from "./db.js";
import { load, save, remove } from "./storage.js";
import { migrateCells, mapLegacyKey, relocateAdultWords, moveMap, describeMoves, CURRENT_PROFILE_VERSION, RANCH_NOTE, LAYOUT8_NOTE } from "./migrate.js";
import { DEFAULT_MODEL, cleanModel } from "./critters.js";
import { PAUSE_CHOICES } from "./speech.js";
import { deleteTeaching, importTeaching } from "./teachdata.js";
import { deleteEveryday, importEveryday } from "./everyday.js";
import { deleteScenes, importScenes } from "./scenedata.js";
import { deleteThings, importThings } from "./things.js";
import { cleanAccess } from "./access.js";
import { cleanFct } from "./fctdata.js";
import { cleanScan } from "./scan.js";
import { cleanStageRule } from "./stagerule.js";
import { normSize, maxStageFor } from "./boardmodel.js";

export const CHILD_VOICE = { voiceURI: "", pitch: 1.5, rate: 1.05, sentenceRate: 0.9, pause: "off" };
export const ADULT_VOICE = { voiceURI: "", pitch: 1.0, rate: 1.0, sentenceRate: 0.9, pause: "off" };

const profiles = [];
let currentId = null;
const photos = new Map(); // photoKey -> { blob, url } for the CURRENT learner only

function newId() { return "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

export const WORDS_BUTTON_CHOICES = ["auto", "always", "never"];
export const KEYBOARD_BUTTON_CHOICES = ["auto", "always", "never"];   // same three choices for the ABC button
export const CAMERA_BUTTON_CHOICES = ["auto", "always", "never"];     // and for the top-bar camera button (Beta 3.1)
export const MATCH_STRICTNESS_CHOICES = ["low", "medium", "high"];    // how sure VOICE must be to suggest one of "My things" (Beta 3.1)

export const WORD_DIAL_CHOICES = ["auto", "always", "never"];
export const DEFAULT_WORD_DIAL = { mode: "auto", holdSec: 0.5, markers: true };
export const DIAL_HOLD_MIN = 0.3, DIAL_HOLD_MAX = 1.0;

// A wordDial object with every field present and in range (used for old learners and when reading backups).
export function cleanWordDial(v) {
  const o = v && typeof v === "object" ? v : {};
  const sec = typeof o.holdSec === "number" && isFinite(o.holdSec) ? o.holdSec : DEFAULT_WORD_DIAL.holdSec;
  return {
    mode: WORD_DIAL_CHOICES.includes(o.mode) ? o.mode : DEFAULT_WORD_DIAL.mode,
    holdSec: Math.round(Math.min(DIAL_HOLD_MAX, Math.max(DIAL_HOLD_MIN, sec)) * 20) / 20,   // steps of 0.05 s
    markers: o.markers === false ? false : true,
  };
}

// Beta 3.20 adds: liftOff (choose the button under the finger when it LIFTS, so a child can slide to correct), zones (a touch between
// buttons goes to the nearest one), keyguard (only the middle of each button responds; extra fingers are ignored), preview (speak on
// touch: the first touch says the word in a lower voice, a second touch on it chooses it), dwellOn/dwellSec (a mouse, trackpad or head
// pointer resting on a button chooses it).
export const DEFAULT_TOUCH = { holdOn: false, holdSec: 0.5, ignoreOn: false, ignoreSec: 1,
  liftOff: false, zones: false, keyguard: false, preview: false, dwellOn: false, dwellSec: 1 };

function makeProfile(name, stage = 1, voice = CHILD_VOICE, gridSize = 45) {
  return {
    id: newId(), name, created: Date.now(), v: CURRENT_PROFILE_VERSION, stage, gridSize,
    words: {}, cells: {}, pages: {}, pins: {}, notices: [],
    voice: { ...voice }, touch: { ...DEFAULT_TOUCH }, model: { ...DEFAULT_MODEL },
    wordsButton: "auto", wordsOnly: false, keyboardButton: "auto", speakLetters: false, letterMode: "names", wordPredict: false,
    cameraButton: "auto", matchStrictness: "medium", littleStrip: "auto", toneWheel: "off", toneSuggested: false,
    wordDial: { ...DEFAULT_WORD_DIAL }, access: cleanAccess(null), scan: cleanScan(null), stageRule: cleanStageRule(null),
    fct: cleanFct(null),
    sendButton: false,                    // (Beta 3.51) the Send button at the end of the message bar
  };
}

// A voice object with every field present: anything missing gets the child default
// (Sentence speed 0.9, pause Off). Used for old learners and when reading backups.
export function cleanVoice(v) {
  const o = v && typeof v === "object" ? v : {};
  const num = (x, d, lo, hi) => (typeof x === "number" && isFinite(x) ? Math.min(hi, Math.max(lo, x)) : d);
  return {
    voiceURI: typeof o.voiceURI === "string" ? o.voiceURI.slice(0, 200) : "",
    pitch: num(o.pitch, CHILD_VOICE.pitch, 0.5, 2),
    rate: num(o.rate, CHILD_VOICE.rate, 0.5, 1.5),
    sentenceRate: num(o.sentenceRate, CHILD_VOICE.sentenceRate, 0.5, 1.5),
    pause: PAUSE_CHOICES.includes(o.pause) ? o.pause : "off",
  };
}

// Learners saved by older versions: upgrade the shape (and move their photos).
async function upgradeProfile(p, board) {
  if (!p.v) {
    // Version 1: everything was keyed by position. Re-key it by word (see js/migrate.js).
    const { words, cells, pins } = migrateCells(board, p.cells);
    const prefix = p.id + "|";
    for (const row of await db.getPrefix("photos", prefix)) {
      const old = row.key.slice(prefix.length);
      const now = mapLegacyKey(board, old);
      if (now !== old) {
        await db.put("photos", prefix + now, row.value);
        await db.del("photos", row.key);
      }
    }
    p.words = words; p.cells = cells; p.pins = pins; p.pages = {};
    p.gridSize = 45; p.v = 2;
    await saveProfile(p);
  }
  if (p.v < 7) {
    // Version 2 -> 3 (Phase 1.6): category pages were reorganized into row groups. Version 3 -> 4 (Phase 1.7A):
    // the Numbers page gained the Number pad button. Version 4 -> 5 (Phase 1.7B): the Play page gained six
    // toy folder buttons and the Animals page eight animal folder buttons. Version 5 -> 6 (Phase 1.8A): folder buttons
    // on the Places, People, Chat, Feelings and Drinks pages, and "ranch" on the Food page became the More food folder
    // (the adult gets a note about ranch). Version 6 -> 7 (Phase 1.8B): folder buttons on the Describing, Time, Numbers,
    // Clothes, Outside and Things Words pages. Words the adult ADDED to a cell that a built-in word
    // now needs are kept and moved (see js/migrate.js; running it again is harmless).
    const r = relocateAdultWords(board, p.cells, p.pages);
    p.cells = r.cells; p.pages = r.pages; p.pins = {};
    const map = moveMap(r.moves);
    if (Object.keys(map).length) {
      const prefix = p.id + "|";
      for (const row of await db.getPrefix("photos", prefix)) {          // their photos move with them
        const to = map[row.key.slice(prefix.length)];
        if (to) { await db.put("photos", prefix + to, row.value); await db.del("photos", row.key); }
      }
    }
    p.notices = [...(p.notices || []), ...describeMoves(r.moves)];
    if (p.v < 6 && !p.notices.includes(RANCH_NOTE)) p.notices.push(RANCH_NOTE);   // (learners already at 6 got it in 1.8A)
    p.v = CURRENT_PROFILE_VERSION;
    p.notices.push(LAYOUT8_NOTE);
    await saveProfile(p);
  }
  if (p.v < 8) {
    // Version 7 -> 8 (Beta 3.23): the Actions folder on the main board moved Favorites (and on the 84 board About me). Words the adult
    // added where a button or a Back cell now sits are moved (same rule as above), and the adult gets a note.
    const r = relocateAdultWords(board, p.cells, p.pages);
    p.cells = r.cells; p.pages = r.pages;
    const map = moveMap(r.moves);
    if (Object.keys(map).length) {
      const prefix = p.id + "|";
      for (const row of await db.getPrefix("photos", prefix)) {
        const to = map[row.key.slice(prefix.length)];
        if (to) { await db.put("photos", prefix + to, row.value); await db.del("photos", row.key); }
      }
    }
    p.notices = [...(Array.isArray(p.notices) ? p.notices : []), ...describeMoves(r.moves), LAYOUT8_NOTE];
    p.v = CURRENT_PROFILE_VERSION;
    await saveProfile(p);
  }
  p.words = p.words || {}; p.cells = p.cells || {}; p.pages = p.pages || {}; p.pins = p.pins || {};
  p.notices = Array.isArray(p.notices) ? p.notices : [];
  p.gridSize = normSize(p.gridSize);
}

export async function initProfiles(board) {
  const stored = await db.getAll("profiles");
  profiles.length = 0;
  profiles.push(...stored.sort((a, b) => a.created - b.created));
  // Learners saved before touch supports existed get the (all off) defaults.
  for (const p of profiles) p.touch = { ...DEFAULT_TOUCH, ...(p.touch || {}) };
  // Learners saved before the model critter existed get the defaults (ring only, 100%).
  for (const p of profiles) p.model = cleanModel(p.model);
  // Learners saved before the Words pages (Phase 1.6B): Words button on Auto, pictures on.
  for (const p of profiles) {
    if (!WORDS_BUTTON_CHOICES.includes(p.wordsButton)) p.wordsButton = "auto";
    p.wordsOnly = p.wordsOnly === true;
  }
  // Learners saved before the keyboard and speech pacing (Phase 1.7): ABC on Auto, letters not spoken,
  // Sentence speed 0.9 and no pauses.
  for (const p of profiles) {
    if (!KEYBOARD_BUTTON_CHOICES.includes(p.keyboardButton)) p.keyboardButton = "auto";
    p.speakLetters = p.speakLetters === true;
    p.letterMode = p.letterMode === "sounds" ? "sounds" : "names";     // (Beta 3.28)
    p.wordPredict = p.wordPredict === true;
    p.fct = cleanFct(p.fct);                                              // (Beta 3.48: FCT mode, off)
    p.sendButton = p.sendButton === true;                                 // (Beta 3.51: Send button, off)
    p.voice = cleanVoice(p.voice);
  }
  // Learners saved before the camera button and My things (Beta 3.1): camera button on Auto, match strictness Medium.
  for (const p of profiles) {
    if (!CAMERA_BUTTON_CHOICES.includes(p.cameraButton)) p.cameraButton = "auto";
    if (!MATCH_STRICTNESS_CHOICES.includes(p.matchStrictness)) p.matchStrictness = "medium";
    if (!CAMERA_BUTTON_CHOICES.includes(p.littleStrip)) p.littleStrip = "auto";      // Beta 3.7: same three choices
    if (p.toneWheel !== "on") p.toneWheel = "off";                                     // Beta 3.16
    p.access = cleanAccess(p.access);                                                  // Beta 3.18
    p.scan = cleanScan(p.scan);                                                        // Beta 3.21
    p.stageRule = cleanStageRule(p.stageRule);                                         // Beta 3.22
    p.toneSuggested = p.toneSuggested === true;
  }
  // Learners saved before the word-forms dial: Auto (from stage 3), hold 0.5 s, markers on.
  for (const p of profiles) p.wordDial = cleanWordDial(p.wordDial);
  for (const p of profiles) await upgradeProfile(p, board);

  // A brand-new device has no learners yet: the quick setup screen (js/setup.js) creates the first one
  // (addProfile) or restores a backup, then app.js calls chooseCurrent(). The old temporary
  // ?stage= / ?voice= settings from the very first prototype are simply cleared.
  remove("stage");
  remove("voice");
  if (profiles.length === 0) return;
  await chooseCurrent();
}

export const hasProfiles = () => profiles.length > 0;

// Make the remembered learner (or the first one) current and load their photos.
export async function chooseCurrent() {
  const wanted = load("currentProfile", null);
  currentId = (profiles.find((p) => p.id === wanted) || profiles[0]).id;
  save("currentProfile", currentId);
  await loadPhotos();
}

export const listProfiles = () => profiles.slice();
export const getCurrent = () => profiles.find((p) => p.id === currentId);
export const saveProfile = (p) => db.put("profiles", p.id, p);

export async function switchTo(id) {
  if (!profiles.find((p) => p.id === id)) return;
  currentId = id;
  save("currentProfile", id);
  await loadPhotos();
}

// opts: { gridSize: 24 | 45 | 84, stage: 1..4 (1..3 on the 24 board) } (from the quick setup screen; the default is the usual new learner)
export async function addProfile(name, { gridSize = 45, stage = 1 } = {}) {
  const size = normSize(gridSize);
  const p = makeProfile(name, Math.min(stage, maxStageFor(size)), CHILD_VOICE, size);
  profiles.push(p);
  await saveProfile(p);
  return p;
}

export async function renameProfile(id, name) {
  const p = profiles.find((x) => x.id === id);
  if (!p) return;
  p.name = name;
  await saveProfile(p);
}

// Never deletes the last remaining learner.
export async function deleteProfile(id) {
  if (profiles.length <= 1) return false;
  const i = profiles.findIndex((p) => p.id === id);
  if (i < 0) return false;
  profiles.splice(i, 1);
  await db.del("profiles", id);
  await db.delPrefix("photos", id + "|");
  for (const store of ["targets", "sessions", "trials"]) await db.delPrefix(store, id + "|");   // teaching data goes too
  await deleteEveryday(id);                                                                         // and the everyday use data
  await deleteScenes(id);                                                                           // and the scenes with their photos (Beta 3.0)
  await deleteThings(id);                                                                           // and "My things" (Beta 3.1)
  if (currentId === id) await switchTo(profiles[0].id);
  return true;
}

// ---- Photos (current learner) ----
async function loadPhotos() {
  for (const ph of photos.values()) URL.revokeObjectURL(ph.url);
  photos.clear();
  const prefix = currentId + "|";
  for (const { key, value } of await db.getPrefix("photos", prefix)) {
    if (value && value.blob) {
      photos.set(key.slice(prefix.length), { blob: value.blob, url: URL.createObjectURL(value.blob) });
    }
  }
}

export const getPhotoUrl = (photoKey) => (photos.get(photoKey) || {}).url || null;

export async function setPhoto(photoKey, blob) {
  const old = photos.get(photoKey);
  if (old) URL.revokeObjectURL(old.url);
  photos.set(photoKey, { blob, url: URL.createObjectURL(blob) });
  await db.put("photos", currentId + "|" + photoKey, { blob });
}

export async function removePhoto(photoKey) {
  const old = photos.get(photoKey);
  if (old) URL.revokeObjectURL(old.url);
  photos.delete(photoKey);
  await db.del("photos", currentId + "|" + photoKey);
}

// ---- Adult-made pages ----
export function newPageId() { return "x" + Math.random().toString(36).slice(2, 7).padEnd(5, "0"); }

// Delete an adult-made page, everything on it, and any pages made on it.
// (The button that opened it is removed by the caller.) Current learner only.
export async function deleteAdultPage(profile, pageId) {
  const doomed = [pageId];
  for (let i = 0; i < doomed.length; i++) {
    for (const [key, cell] of Object.entries(profile.cells)) {
      if (key.startsWith(doomed[i] + ":") && cell.opens && !doomed.includes(cell.opens)) doomed.push(cell.opens);
    }
  }
  for (const id of doomed) {
    for (const key of Object.keys(profile.cells)) {
      if (key.startsWith(id + ":")) { delete profile.cells[key]; await removePhoto(key); }
    }
    delete profile.pages[id];
  }
  await saveProfile(profile);
}

// ---- Backup and restore support ----
// Every photo of one learner (works for any learner, not just the current one):
// returns [{ key: photoKey, blob }, ...]
export async function getPhotoBlobs(profileId) {
  const prefix = profileId + "|";
  const rows = await db.getPrefix("photos", prefix);
  return rows.filter((r) => r.value && r.value.blob).map((r) => ({ key: r.key.slice(prefix.length), blob: r.value.blob }));
}

// Add the clean learner `data` (from js/backup.js) to this device.
//   replaceId = id of an existing learner to overwrite, or null to add a new one.
// `data` = { name, stage, gridSize, words, cells, pages, pins, voice, touch, model, wordsButton, wordsOnly, keyboardButton, speakLetters, wordDial,
//            cameraButton, matchStrictness, things: null | { list },
//            notices, teaching: null | { targets, sessions, trials }, everyday: null | { settings, events, utterances, daily, firstSeen },
//            photos: [{ key, blob }] }
// Returns the saved profile.
export async function importLearner(data, replaceId = null) {
  let p = replaceId ? profiles.find((x) => x.id === replaceId) : null;
  let keepRewards = [];
  if (p) {
    p.name = data.name;
    p.stage = data.stage;
    p.gridSize = data.gridSize;
    p.words = data.words; p.cells = data.cells; p.pages = data.pages; p.pins = data.pins;
    p.notices = data.notices || [];
    p.v = CURRENT_PROFILE_VERSION;
    p.voice = data.voice;
    p.touch = data.touch;
    p.model = data.model;
    p.wordsButton = data.wordsButton; p.wordsOnly = data.wordsOnly;
    p.keyboardButton = data.keyboardButton; p.speakLetters = data.speakLetters;
    p.letterMode = data.letterMode === "sounds" ? "sounds" : "names"; p.wordPredict = data.wordPredict === true;
    p.cameraButton = data.cameraButton; p.matchStrictness = data.matchStrictness;
    if (data.littleStrip) p.littleStrip = data.littleStrip;
    if (data.toneWheel) p.toneWheel = data.toneWheel;
    p.access = cleanAccess(data.access);
    p.scan = cleanScan(data.scan);
    p.stageRule = cleanStageRule(data.stageRule);
    p.wordDial = cleanWordDial(data.wordDial);
    p.fct = cleanFct(data.fct);
    p.sendButton = data.sendButton === true;
    // Reward pictures belong to the teaching data: when the backup has none, the learner keeps theirs.
    if (!data.teaching) keepRewards = (await db.getPrefix("photos", p.id + "|reward:")).filter((r) => r.value && r.value.blob);
    await db.delPrefix("photos", p.id + "|");
  } else {
    p = makeProfile(data.name, data.stage, data.voice);
    p.gridSize = data.gridSize;
    p.words = data.words; p.cells = data.cells; p.pages = data.pages; p.pins = data.pins;
    p.notices = data.notices || [];
    p.touch = data.touch;
    p.model = data.model;
    p.wordsButton = data.wordsButton; p.wordsOnly = data.wordsOnly;
    p.keyboardButton = data.keyboardButton; p.speakLetters = data.speakLetters;
    p.letterMode = data.letterMode === "sounds" ? "sounds" : "names"; p.wordPredict = data.wordPredict === true;
    p.cameraButton = data.cameraButton; p.matchStrictness = data.matchStrictness;
    if (data.littleStrip) p.littleStrip = data.littleStrip;      // (Beta 3.18: a NEW learner from a backup now keeps these too)
    if (data.toneWheel) p.toneWheel = data.toneWheel;
    p.fct = cleanFct(data.fct);
    p.sendButton = data.sendButton === true;
    p.access = cleanAccess(data.access);
    p.scan = cleanScan(data.scan);
    p.stageRule = cleanStageRule(data.stageRule);
    p.wordDial = cleanWordDial(data.wordDial);
    profiles.push(p);
  }
  await saveProfile(p);
  for (const ph of data.photos) await db.put("photos", p.id + "|" + ph.key, { blob: ph.blob });
  for (const r of keepRewards) await db.put("photos", r.key, r.value);
  if (data.teaching) {                       // targets, sessions and trials from the backup replace this learner's
    await deleteTeaching(p.id);
    await importTeaching(p.id, data.teaching);
  }
  if (data.everyday) await importEveryday(p.id, data.everyday);   // everyday use data (Beta 2.2) replaces this learner's; summaries are rebuilt
  if (data.scenes) {                         // scenes (Beta 3.0) from the backup replace this learner's; a backup without them leaves them alone
    p.activeScene = (await importScenes(p.id, data.scenes)) || null;
    await saveProfile(p);
  }
  if (data.things) await importThings(p.id, data.things);        // My things (Beta 3.1) from the backup replace this learner's
  if (p.id === currentId) await loadPhotos();   // the learner on screen changed: reload their photos
  return p;
}
