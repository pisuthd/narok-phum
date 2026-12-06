// 5 — PALACE stills: Beat 1 (0:10–0:30). Run first, REVIEW, then script 6.
// palace-ext (pure T2I, no refs — exterior never existed, nothing to lock to).
// doors-closed (key-201 roomRef: same viewpoint, doors shut — the true 1door open pin).
// enter / hall-advance (3 refs, one job each: man = face, halt = costume, key-201 = room).
// enter-close (man + halt + enter: same doors but closer, face big — the 1door closer).
// Run (from scripts/): node 5-palace-stills.js [palace-ext|doors-closed|enter|enter-close|hall-advance|all]
// Out: outputs/adv-still-p-{palace-ext,doors-closed,enter,enter-close,hall-advance}-1k.png (~$0.05 each, first run only)
// Gate: CHECK facade ↔ key-201/700 palette match, his face/coat, one-person count.
import { readFileSync, existsSync } from "node:fs";
import { submit, pollToDone, downloadAll, out } from "./flux/lib/bfl.js";

const man = out("man-crop-2-256.png");
const halt = out("adv-still-s1-halt-1k.png");
const key201 = out("splat-keys/key-201.png");
const enterWide = out("adv-still-p-enter-1k.png");
const doorsClosedDoor = out("adv-still-p-doors-closed-door-1k.png");
for (const p of [man, key201]) if (!existsSync(p)) throw new Error(`missing ${p}`);

const STILLS = {
  "palace-ext": {
    refs: [],
    prompt:
      "Baroque palace facade at night, pale stone with gilt window frames, tall dark windows, " +
      "a single warm-lit window among them, steep slate roof against a moonlit sky, ground mist curling " +
      "across the forecourt, bare winter trees at the flanks. Photorealistic cinematic still, cold moonlight " +
      "with one warm window glow. Locked static wide shot, no people, no text.",
  },
  "doors-closed": {
    refs: [key201],
    prompt:
      "Image 1 is a baroque grand hall — keep its exact architecture and viewpoint: checkered marble floor, " +
      "gilded reliefs, chandeliers, tall windows. One change: the far double doors stand fully CLOSED, " +
      "white and gold leaves shut against black seams, no light beyond them. Cold dark empty hall, " +
      "no people, no lantern, dust hanging in the gloom. Photorealistic cinematic still. " +
      "Locked static wide shot, no people, no text.",
  },
  "enter": {
    refs: [man, halt, key201],
    prompt:
      "Image 1 is the capped man, keep his exact face. " +
      "Image 2 shows the same man in his early-1800s steward's dress — keep the exact coat, waistcoat and cravat. " +
      "Image 3 is a baroque grand hall — keep its exact architecture: checkered marble floor, gilded reliefs, " +
      "chandeliers, tall windows, far double doors standing open into darkness. " +
      "Same hall viewpoint as Image 3, but a small warm lantern glow now burns in the far dark doorway " +
      "and he steps through it, lantern raised, mid-stride entering the hall. Photorealistic cinematic still, " +
      "cold hall gloom with warm lantern pool around him. Locked static wide shot, exactly one person, no text.",
  },
  "enter-close": {
    refs: [man, halt, doorsClosedDoor],
    prompt:
      "Image 1 is the capped man, keep his exact face, eyes, nose, mouth, stubble and cap. " +
      "Image 2 shows the same man in his early-1800s steward's dress — keep the exact coat, waistcoat and cravat. " +
      "Image 3 is a tight door framing: closed baroque double doors centered, gilt panels, chandelier above — " +
      "keep this exact framing and viewpoint, but the doors stand OPEN with him stepping through toward the camera, " +
      "half-body, full face large and square to the lens, an iron lantern raised, warm light on his face, " +
      "checkered marble underfoot. He has just opened the door. Photorealistic cinematic still, " +
      "cold gloom with warm lantern key. Locked static medium shot, exactly one person, no text.",
  },
  "hall-advance": {
    refs: [man, halt, key201],
    prompt:
      "Image 1 is the capped man, keep his exact face. " +
      "Image 2 shows the same man in his early-1800s steward's dress — keep the exact coat, waistcoat and cravat. " +
      "Image 3 is a baroque grand hall — keep its exact architecture: checkered marble floor, gilded reliefs, " +
      "chandeliers, tall windows. Closer down the same hall: he walks mid-floor toward the camera at an unhurried pace, " +
      "an iron lantern held high, its warm beam cutting the gloom, dust drifting in the light, dead chandeliers above. " +
      "Photorealistic cinematic still, cold hall gloom with warm lantern key on his face. " +
      "Locked static medium-wide shot, exactly one person, no text.",
  },
};

const args = process.argv.slice(2);
const names = !args.length || args[0] === "all" ? Object.keys(STILLS) : args;
for (const n of names) if (!STILLS[n]) throw new Error(`unknown '${args[0]}' — pick: ${Object.keys(STILLS).join(" | ")} | all`);

for (const n of names) {
  const p = out(`adv-still-p-${n}-1k.png`);
  if (existsSync(p)) { console.log(`reuse ${p}`); continue; }
  const { refs, prompt } = STILLS[n];
  for (const r of refs) if (!existsSync(r)) throw new Error(`missing ${r} — run node 3-scene1-stills.js halt first AND review it`);
  console.log(`still=${n} refs=${refs.length}`);
  const sub = await submit("/v1/flux-3-image", {
    prompt,
    ...(refs.length ? { images: refs.map((r) => readFileSync(r).toString("base64")) } : {}),
    resolution: "1k",
    aspect_ratio: "16:9",
  });
  const done = await pollToDone(sub.polling_url, `p-still-${n}`, 6000);
  await downloadAll(done.result, p);
  console.log(`saved ${p}`);
}
console.log("done — REVIEW facade/palette match + face/coat/count, then run: node 6-palace-video.js <clip>");
