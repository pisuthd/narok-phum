// 3 — SCENE 1 stills: hook run (solo son + lantern). Run first, REVIEW, then script 4.
// Beat 0 needs: run1 (half-body frontal, full face — identity pin), run2 (wider run),
// listen (stopped, head turned). Existing files are reused, never re-rendered.
// Ref: man-crop-2.png (tight face crop — far better face lock than full-body man-crop.png).
// Framing rule per FLUX stills: run1 = half-body / full-face frontal so the i2v open
// pin carries his exact face; never open on a distant full body.
// Run (from scripts/): node 3-scene1-stills.js [run1|run2|listen|all]
// Out: outputs/adv-still-s1-{run1,run2,listen}-1k.png (~$0.05 each, first run only)
// Gate: CHECK face / coat / one-person count on all 3 before running script 4.
import { readFileSync, existsSync } from "node:fs";
import { submit, pollToDone, downloadAll, out } from "./flux/lib/bfl.js";

// man-crop-2.png itself is 234×193 — BFL rejects refs <256px, so use the
// Lanczos-upscaled copy (same face, 468×386). Regenerate with python if missing.
const man = out("man-crop-2-256.png");
if (!existsSync(man)) throw new Error(`missing ${man} — upscale man-crop-2.png to >=256px first`);

// Shared wardrobe lock: early-1800s working dress, NEVER modern. Same string goes in every
// preset below AND in script 4's t2v/v2v prompts (0a/0b have no pins, so words alone must hold it).
const WARD = "early-1800s working dress: dark heavy wool steward's coat with high collar, waistcoat, cravat, dark trousers, scuffed boots";

const STILLS = {
  "run1": "Image 1 is the capped man, keep his exact face, eyes, nose, mouth, stubble and cap. " +
    "He wears " + WARD + ". " +
    "Dark horror forest at night, gnarled black trees blurred behind, ground fog. Half-body frontal portrait, " +
    "full face square to the lens, chest up, he runs toward the camera at full stride, expression focused and determined, " +
    "an iron lantern raised in his left hand glowing warm on his face, coat collar flying, breath visible. " +
    "Photorealistic cinematic still, cold moonlight key left, warm lantern fill on face. " +
    "Locked static medium-close shot, face sharp and centered, exactly one person, no text.",
  "run2": "Image 1 is the capped man, keep exact face. He wears " + WARD + ". " +
    "Deeper horror forest at night, twisted trunks closing both sides, waist-high fog. Wider view than run1, he runs " +
    "toward the lens at full stride, lantern thrust forward in his right hand lighting his face from below, jaw set, coat flying. " +
    "Photorealistic cinematic still, cold moonlight key left, lantern underlight. " +
    "Locked static wide shot, full body visible, exactly one person, no text.",
  "listen": "Image 1 is the capped man, keep exact face. He wears " + WARD + ". " +
    "Horror forest clearing edge at night, fog pooled on wet earth, black canopy above. He has stopped running, " +
    "body half-turned, head cocked listening past the lens, calm and alert, lantern raised high in still air, flame steady. " +
    "Photorealistic cinematic still, chiaroscuro moonlight. " +
    "Locked static medium shot, exactly one person, no text.",
  "halt": "Image 1 is the capped man, keep his exact face, eyes, nose, mouth, stubble and cap. " +
    "He wears " + WARD + ". " +
    "Dark horror forest at night, black trunks looming behind, ground fog curling past. Close frontal portrait, " +
    "full face square to the lens: he has just stopped running and stands composed, breathing hard but controlled, " +
    "head turned toward the camera listening intently, calm alert expression, mouth closed, brow relaxed, " +
    "an iron lantern raised high beside his face casting warm flickering light across it. " +
    "Photorealistic cinematic still, cold moonlight key left, warm lantern fill on face. " +
    "Locked static close-up, face sharp and centered, exactly one person, no text.",
};

const args = process.argv.slice(2);
const names = !args.length || args[0] === "all" ? Object.keys(STILLS) : args;
for (const n of names) if (!STILLS[n]) throw new Error(`unknown '${n}' — pick: ${Object.keys(STILLS).join(" | ")}`);

for (const n of names) {
  const p = out(`adv-still-s1-${n}-1k.png`);
  if (existsSync(p)) { console.log(`reuse ${p}`); continue; }
  console.log(`still=${n} refs=1 (solo son)`);
  const sub = await submit("/v1/flux-3-image", {
    prompt: STILLS[n],
    images: [readFileSync(man).toString("base64")],
    resolution: "1k",
    aspect_ratio: "16:9",
  });
  const done = await pollToDone(sub.polling_url, `s1-still-${n}`, 6000);
  await downloadAll(done.result, p);
  console.log(`saved ${p}`);
}
console.log("done — REVIEW face/coat/count on all stills, then run: node 4-scene1-video.js");
