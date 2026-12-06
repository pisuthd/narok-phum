// 9 — HELL stills: fracture + wake pins (gate + fall need no stills: v2v. reveal comes later).
// hell-fracture (1 ref: key-700) — blue mirror chamber mid-collapse. Statues live in the antechamber
//   (different room) — no statue here; fracture + ember carry the shot.
// hell-wake (2 refs: man + halt) — him sprawled motionless on blackened marble, lantern burning nearby.
//   No woman — she stays out until the reveal clip.
// Run (from scripts/): node 9-hell-stills.js [hell-fracture|hell-wake|all]
// Out: outputs/adv-still-h-{hell-fracture,hell-wake}-1k.png (~$0.05 each, first run only)
// Gate: CHECK no people in fracture, his face/coat in wake, no readable text.
import { readFileSync, existsSync } from "node:fs";
import { submit, pollToDone, downloadAll, out } from "./flux/lib/bfl.js";

const man = out("man-crop-2-256.png");
const halt = out("adv-still-s1-halt-1k.png");
const key700 = out("splat-keys/key-700.png");
for (const p of [man, halt, key700]) if (!existsSync(p)) throw new Error(`missing ${p}`);

const WARD = "early-1800s working dress: dark heavy wool steward's coat with high collar, waistcoat, cravat, dark trousers, scuffed boots";

const STILLS = {
  "hell-fracture": {
    refs: [key700],
    prompt:
      "Image 1 is a blue-and-gold baroque mirror chamber — keep its exact architecture: blue panels, tall mirrors, " +
      "crystal chandeliers, oval gilt chairs, checkered marble floor. One change: the room mid-collapse into a burning " +
      "nightmare — black cracks crawling across the marble, mirrors fracturing with split reflections, blue draining " +
      "from the panels to black, ember-orange light eating from below, ash hanging in the air. Cold blue dying into ember. " +
      "Photorealistic cinematic still. Locked static wide shot, no people, no text.",
  },
  "hell-wake": {
    refs: [man, halt],
    prompt:
      "Image 1 is the capped man, keep his exact face, even slack and unconscious. " +
      "Image 2 shows the same man in " + WARD + " — keep the exact coat, waistcoat and cravat, torn and soot-stained. " +
      "A burning grand hall at night: blackened checkered marble, fire glow, toppled gilt chairs, smoke. He lies sprawled " +
      "motionless face-down on the debris, one arm flung out, his iron lantern lying burning nearby. Cold night devoured " +
      "by firelight. Photorealistic cinematic still. Locked static wide shot, exactly one person, no text.",
  },
};

const args = process.argv.slice(2);
const names = !args.length || args[0] === "all" ? Object.keys(STILLS) : args;
for (const n of names) if (!STILLS[n]) throw new Error(`unknown '${args[0]}' — pick: ${Object.keys(STILLS).join(" | ")} | all`);

for (const n of names) {
  const p = out(`adv-still-h-${n}-1k.png`);
  if (existsSync(p)) { console.log(`reuse ${p}`); continue; }
  const { refs, prompt } = STILLS[n];
  for (const r of refs) if (!existsSync(r)) throw new Error(`missing ${r}`);
  console.log(`still=${n} refs=${refs.length}`);
  const sub = await submit("/v1/flux-3-image", {
    prompt,
    images: refs.map((r) => readFileSync(r).toString("base64")),
    resolution: "1k",
    aspect_ratio: "16:9",
  });
  const done = await pollToDone(sub.polling_url, `h-still-${n}`, 6000);
  await downloadAll(done.result, p);
  console.log(`saved ${p}`);
}
console.log("done — REVIEW no-people + his face + her distant back-view, then run: node 10-hell-video.js <clip>");
