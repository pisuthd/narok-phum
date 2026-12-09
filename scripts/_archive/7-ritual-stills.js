// 7 — RITUAL stills (DONE: portrait. NEW: Scene 4–5). CUT: circle-hands / circle-face / flash-dream / connect /
//   read / knife coverage all dropped — files may linger on disk, nothing references them.
// portrait (2 refs: woman + her face — DONE, generated).
// circle-wide (2 refs: man + halt) — Scene 4 opener: high overhead, full man + whole glowing
//   circle, lantern in hand about to take the center. New chapel room in words, no room ref.
// ritual-face (2 refs: man + halt) — Scene 5 trigger: tight full-face close-up.
// memory-kid (2 refs: woman + her face) — mother + small boy, daylight, profiles never frontal:
//   the unlocked kid face stays hidden by angle, not haze.
// bloom (NO refs, pure t2v) — plain warm-white blur, the seam-hider between face and memory.
// Run (from scripts/): node 7-ritual-stills.js [portrait|circle-wide|ritual-face|memory-kid|bloom|all]
// Out: outputs/adv-still-r-{portrait,circle-wide,ritual-face,memory-kid,bloom}-1k.png (~$0.05 each, first run only)
// Gate: CHECK her face (portrait = mother), his face/coat, one-person count, no readable text anywhere.
import { readFileSync, existsSync } from "node:fs";
import { submit, pollToDone, downloadAll, out } from "./flux/lib/bfl.js";

const man = out("man-crop-2-256.png");
const halt = out("adv-still-s1-halt-1k.png");
const woman = out("woman-crop.png");
const womanFace = out("woman-face.png");
for (const p of [man, halt, woman, womanFace]) if (!existsSync(p)) throw new Error(`missing ${p}`);

const WARD = "early-1800s working dress: dark heavy wool steward's coat with high collar, waistcoat, cravat, dark trousers, scuffed boots";

const STILLS = {
  "portrait": {
    refs: [woman, womanFace],
    prompt:
      "Image 1 is a blonde woman, Image 2 is a close-up of her face — keep her exact eyes, nose, lips, wavy blonde hair. " +
      "A baroque oil portrait in a heavy gilt frame hanging on a dark palace wall: she wears a dark green velvet dress, " +
      "solemn gaze meeting the viewer — but the color has bled out of the painting, near-monochrome gray flesh with " +
      "only faint ghosts of green in the dress. Aged canvas, yellowed varnish, soot staining at the edges, one diagonal " +
      "slash across the lower canvas. A candle sconce burns beside the frame, warm living flicker on the gold, cold gloom around. " +
      "Photorealistic cinematic still of the painting. Locked static medium shot, painted figure only, no real people, no text.",
  },
  "circle-wide": {
    refs: [man, halt],
    prompt:
      "Image 1 is the capped man, keep his exact face. " +
      "Image 2 shows the same man in " + WARD + " — keep the exact coat, waistcoat and cravat. " +
      "A vast dark German palace chapel chamber, a different room from anywhere before: tall gothic-arched windows " +
      "with cold light shafts, dark wood paneling, dark stone floor, candle sconces. High overhead: he kneels at the " +
      "edge of a large circular sigil drawn in chalk and ash on the stone, one hand extended over the lines tracing " +
      "the final arc, concentric geometry with a faint glow waking in the finished lines, abstract geometry only, no " +
      "letters or runes, a ring of unlit candles around it, his iron lantern in his other hand about to take the center. " +
      "Cold gloom cut by window shafts, warm lantern pool. Photorealistic cinematic still. " +
      "Locked static overhead shot, full man and whole circle visible, exactly one person, no text.",
  },
  "ritual-face": {
    refs: [man, halt],
    prompt:
      "Image 1 is the capped man, keep his exact face, eyes, nose, mouth, stubble and cap. " +
      "Image 2 shows the same man in " + WARD + " — keep the exact coat, waistcoat and cravat. " +
      "Tight full-face close-up: he stares past the lens, lantern and candle light flickering warm across his face, " +
      "darkness behind, something dawning in his expression. Cold gloom with warm flickering key. " +
      "Photorealistic cinematic still. Locked static close-up, exactly one person, no text.",
  },
  "memory-kid": {
    refs: [woman, womanFace],
    prompt:
      "Image 1 is a blonde woman, Image 2 is a close-up of her face — keep her long wavy blonde hair. " +
      "Warm daylight palace chamber: she kneels in a dark green velvet dress, arms around a small boy of six in a " +
      "dark cap, his head against her shoulder; both faces in soft profile, never frontal, likeness gentle. Golden " +
      "daylight through tall windows, dust glowing in the air. Warmth only, no cold tones. Photorealistic cinematic " +
      "still. Locked static medium shot, exactly two people, no text.",
  },
  "bloom": {
    refs: [],
    prompt:
      "Abstract warm white-gold overexposed glow, soft blooming haze filling the whole frame, no shapes, no people, " +
      "no objects, no text. Pure light transition plate. 16:9.",
  },
};

const args = process.argv.slice(2);
const names = !args.length || args[0] === "all" ? Object.keys(STILLS) : args;
for (const n of names) if (!STILLS[n]) throw new Error(`unknown '${args[0]}' — pick: ${Object.keys(STILLS).join(" | ")} | all`);

for (const n of names) {
  const p = out(`adv-still-r-${n}-1k.png`);
  if (existsSync(p)) { console.log(`reuse ${p}`); continue; }
  const { refs, prompt } = STILLS[n];
  for (const r of refs) if (!existsSync(r)) throw new Error(`missing ${r}`);
  console.log(`still=${n} refs=${refs.length}`);
  const sub = await submit("/v1/flux-3-image", {
    prompt,
    ...(refs.length ? { images: refs.map((r) => readFileSync(r).toString("base64")) } : {}),
    resolution: "1k",
    aspect_ratio: "16:9",
  });
  const done = await pollToDone(sub.polling_url, `r-still-${n}`, 6000);
  await downloadAll(done.result, p);
  console.log(`saved ${p}`);
}
console.log("done — REVIEW her face (portrait=mother) + his face/coat/count + no readable text, then run: node 8-ritual-video.js <clip>");
