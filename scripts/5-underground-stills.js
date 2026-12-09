// 5 — UNDERGROUND DESCENT still (U1). Run first, REVIEW, then script 6.
// descent (refs: lead + friend — faces ARE the shot, strictest review yet).
// Run (from scripts/): node 5-underground-stills.js [descent|all]
// Out: outputs/adv-still-u1-descent-1k.png (~$0.05, first run only)
// Gate: CHECK both faces vs refs, cap on lead, hand on wall, lantern underlight.
import { readFileSync, existsSync } from "node:fs";
import { submit, pollToDone, downloadAll, out } from "./flux/lib/bfl.js";

const lead = out("man-crop-2-256.png");
const friend = out("friend-face.png");
for (const [n, p] of [["lead", lead], ["friend", friend]])
  if (!existsSync(p)) throw new Error(`missing ${p} (${n}) — restore from outputs/`);

const LEAD_WARD = "dark homespun wool coat with high collar, waistcoat, cravat, dark trousers, scuffed boots, worn dark cap pulled low";
const FRIEND_WARD = "patched linen shirt, worn leather vest, dark trousers, worn shoes, bareheaded with dark tousled hair, never a cap";

const STILLS = {
  "descent-wide": {
    refs: [lead, friend], aspect: "16:9",
    note: "Image 1 is the male lead — keep his exact face, cap, coat and build. " +
      "Image 2 is his friend — keep his exact face, coat and build. ",
    prompt:
      `He wears ${LEAD_WARD}; his friend wears ${FRIEND_WARD}. ` +
      "Wide side view of a straight stone staircase dropping left to right: the two men full-body " +
      "in profile descending step by step DOWN, the lead lower and ahead with his lantern held out front, " +
      "the friend a step above behind with one hand trailing the wet stone wall, blackness top and bottom. " +
      "Photorealistic cinematic still. Exactly two men walking down, no text.",
  },
  "descent": {
    refs: [lead, friend],
    note: "Image 1 is the male lead — keep his exact face and cap. " +
      "Image 2 is his friend — keep his exact face. ",
    prompt:
      `He wears ${LEAD_WARD}; his friend wears ${FRIEND_WARD}. ` +
      "Two men walking toward the viewer through a flat underground stone passage, faces forward " +
      "at the lens, lantern light on their faces, wet rock walls close on both sides. " +
      "Photorealistic cinematic still. Exactly two men, no text.",
  },
};

const args = process.argv.slice(2);
const names = !args.length || args[0] === "all" ? Object.keys(STILLS) : args;
for (const n of names) if (!STILLS[n]) throw new Error(`unknown '${n}' — pick: ${Object.keys(STILLS).join(" | ")}`);

for (const n of names) {
  const p = out(`adv-still-u1-${n}-1k.png`);
  if (existsSync(p)) { console.log(`reuse ${p}`); continue; }
  const s = STILLS[n];
  const refs = s.refs;
  for (const r of refs) if (!existsSync(r)) throw new Error(`missing ${r} — generate it first`);
  console.log(`still=${n} refs=${refs.length}`);
  const sub = await submit("/v1/flux-3-image", {
    prompt: (s.note ?? "") + s.prompt,
    ...(refs.length ? { images: refs.map((r) => readFileSync(r).toString("base64")) } : {}),
    resolution: "1k",
    aspect_ratio: "16:9",
  });
  const done = await pollToDone(sub.polling_url, `u1-still-${n}`, 6000);
  await downloadAll(done.result, p);
  console.log(`saved ${p}`);
}
console.log("done — REVIEW faces/cap/hand/lantern, then run: node 6-underground-video.js descent");
