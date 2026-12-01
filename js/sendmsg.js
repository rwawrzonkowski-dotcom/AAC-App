// Send the message (Beta 3.51, Richard approved Dec 1): a Send button at the end of the message bar shares what the learner built
// through the iPad's share sheet (Messages, Mail, AirDrop...), as BOTH the text and a picture of the words with their symbols.
//   - Free for everyone (communication is never a paid feature). Off by default; an adult turns it on per learner
//     (Adult menu > Board > Buttons on the board > Send button).
//   - The learner may send to anyone (Richard: a learner who sends messages meaningfully has the prerequisite impulse control).
//   - Nothing goes through a server: the iPad's own share sheet sends it. V.O.I.C.E. never sees the recipient.
//   - The picture is drawn ahead of time, each time the message changes, because Safari only allows the share sheet straight
//     from a tap (waiting for pictures to load inside the tap would be refused).
//   - Where the browser cannot share (some computers), a window shows the picture and the text with Copy and Save.
// Recorded with everyday use as how "send" (not a word).
import { h, openOverlay, toast } from "./ui.js";

const TILE_W = 150, TILE_H = 176, GAP = 14, PAD = 28, PER_ROW = 6, IMG = 104;
let H = null;
let cache = { key: "", file: null, url: null };
let timer = null;

/** hooks: { sentence() -> [{label, spoken, id}], picture(id) -> {url, type}, colorOf(type) -> css color, record(info), name() } */
export function initSend(hooks) { H = hooks; }

const keyOf = (items) => JSON.stringify(items.map((w) => [w.label, w.id || ""]));
export const textOf = (items) => items.map((w) => w.label).join(" ").replace(/\s+([?.!,])/g, "$1").trim();

/** The message changed: draw its picture a moment later (in the background). */
export function messageChanged() {
  clearTimeout(timer);
  timer = setTimeout(prepare, 250);
}

function loadImg(url) {
  return new Promise((res) => {
    if (!url) return res(null);
    const im = new Image();
    im.onload = () => res(im);
    im.onerror = () => res(null);
    im.src = url;
  });
}

function fitText(ctx, text, maxW, size, weight = 700) {
  let s = size;
  do { ctx.font = `${weight} ${s}px Lexend, "Atkinson Hyperlegible", system-ui, sans-serif`; s -= 1; } while (ctx.measureText(text).width > maxW && s > 11);
}

function roundRect(ctx, x, y, w, h2, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h2, r); ctx.arcTo(x + w, y + h2, x, y + h2, r);
  ctx.arcTo(x, y + h2, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

/** Draw the message as a picture: the sentence on top, then one tile per word (symbol or the adult's photo, word under it). */
export async function drawPicture(items) {
  const n = items.length;
  const cols = Math.min(PER_ROW, Math.max(1, n));
  const rows = Math.ceil(n / cols);
  const W = PAD * 2 + cols * TILE_W + (cols - 1) * GAP;
  const TOP = 78;
  const Hh = PAD + TOP + rows * TILE_H + (rows - 1) * GAP + PAD + 26;
  const c = document.createElement("canvas");
  c.width = W; c.height = Hh;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#fbf6ea"; ctx.fillRect(0, 0, W, Hh);
  ctx.fillStyle = "#2a2350"; ctx.textBaseline = "middle"; ctx.textAlign = "left";
  fitText(ctx, textOf(items), W - PAD * 2, 34, 800);
  ctx.fillText(textOf(items), PAD, PAD + 26);
  const pics = await Promise.all(items.map((w) => { const p = w.id ? H.picture(w.id) : null; return loadImg(p && p.url); }));
  items.forEach((w, i) => {
    const x = PAD + (i % cols) * (TILE_W + GAP), y = PAD + TOP + Math.floor(i / cols) * (TILE_H + GAP);
    const p = w.id ? H.picture(w.id) : null;
    roundRect(ctx, x, y, TILE_W, TILE_H, 14);
    ctx.fillStyle = H.colorOf(p && p.type) || "#ffffff"; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = "#3d3a4f"; ctx.stroke();
    const im = pics[i];
    if (im) {
      const s = Math.min(IMG / im.naturalWidth, IMG / im.naturalHeight) || 1;
      const dw = im.naturalWidth * s, dh = im.naturalHeight * s;
      if (p && p.photo) { ctx.save(); roundRect(ctx, x + (TILE_W - IMG) / 2, y + 12, IMG, IMG, 10); ctx.clip();
        const cs = Math.max(IMG / im.naturalWidth, IMG / im.naturalHeight); const cw = im.naturalWidth * cs, ch = im.naturalHeight * cs;
        ctx.drawImage(im, x + (TILE_W - cw) / 2, y + 12 + (IMG - ch) / 2, cw, ch); ctx.restore(); }
      else ctx.drawImage(im, x + (TILE_W - dw) / 2, y + 12 + (IMG - dh) / 2, dw, dh);
    }
    ctx.fillStyle = "#111111"; ctx.textAlign = "center";
    fitText(ctx, w.label, TILE_W - 14, im ? 24 : 30);
    ctx.fillText(w.label, x + TILE_W / 2, im ? y + TILE_H - 30 : y + TILE_H / 2);
    ctx.textAlign = "left";
  });
  ctx.fillStyle = "#6b6585"; ctx.font = "600 15px Lexend, system-ui, sans-serif"; ctx.textAlign = "right";
  ctx.fillText("Sent with V.O.I.C.E.", W - PAD, Hh - PAD + 4);
  return new Promise((res) => c.toBlob((b) => res(b), "image/png"));
}

async function prepare() {
  const items = H.sentence().filter((w) => w && w.label);
  const key = keyOf(items);
  if (!items.length) { cache = { key, file: null, url: null }; return; }
  if (key === cache.key && cache.file) return;
  try {
    const blob = await drawPicture(items);
    if (keyOf(H.sentence().filter((w) => w && w.label)) !== key) return;     // changed again while drawing
    const name = "message-" + new Date().toISOString().slice(0, 10) + ".png";
    cache = { key, file: blob ? new File([blob], name, { type: "image/png" }) : null, url: null };
  } catch (e) { cache = { key: "", file: null, url: null }; }
}

/** The Send button was tapped. Must run straight from the tap (no waiting before navigator.share). */
export function sendNow() {
  const items = H.sentence().filter((w) => w && w.label);
  if (!items.length) { toast("Make a message first."); return; }
  const text = textOf(items);
  const fresh = cache.file && cache.key === keyOf(items) ? cache.file : null;
  const record = (how) => { try { H.record({ text, words: items.length, picture: !!fresh, via: how }); } catch (e) { /* never block sending */ } };
  if (navigator.share) {
    const withPic = fresh && navigator.canShare && navigator.canShare({ files: [fresh] }) ? { text, files: [fresh] } : { text };
    navigator.share(withPic).then(() => record("share")).catch((e) => {
      if (e && e.name === "AbortError") return;                 // the learner closed the share sheet
      if (withPic.files) navigator.share({ text }).then(() => record("share")).catch(() => fallback(text, fresh, record));
      else fallback(text, fresh, record);
    });
    return;
  }
  fallback(text, fresh, record);
}

// No share sheet here (some computers): show the picture and the text, with Copy and Save.
async function fallback(text, file, record) {
  if (!file) { const b = await drawPicture(H.sentence().filter((w) => w && w.label)); file = b ? new File([b], "message.png", { type: "image/png" }) : null; }
  const url = file ? URL.createObjectURL(file) : null;
  const o = openOverlay([
    h("div", { class: "menu-head" }, h("h1", { text: "Send this message" }),
      h("button", { type: "button", class: "btn primary", id: "send-close", text: "Close", onclick: () => { o.close(); if (url) URL.revokeObjectURL(url); } })),
    h("div", { class: "menu-body send-body" },
      h("p", { class: "muted", text: "This device has no share sheet. Copy the text or save the picture, then paste or attach it in a message." }),
      url ? h("img", { class: "send-pic", id: "send-pic", src: url, alt: text }) : null,
      h("p", { class: "send-text", id: "send-text", text }),
      h("div", { class: "seg-row" },
        h("button", { type: "button", class: "btn", id: "send-copy", text: "Copy text", onclick: async () => {
          try { await navigator.clipboard.writeText(text); toast("Copied"); record("copy"); } catch (e) { toast("Could not copy"); } } }),
        url ? h("a", { class: "btn", id: "send-save", href: url, download: file.name, text: "Save picture", onclick: () => record("save") }) : null)),
  ], { sheetClass: "menu send-sheet" });
}
