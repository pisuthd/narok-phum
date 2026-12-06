// UNUSED — SUPERSEDED by 3-scene1-stills.js onwards (Beat 0 hook-first plan).
// Kept for reference only; do NOT run for the current film (forest 14s arc retired).
// 2 — forest stills set for the 14s storyboard (checker-free by construction)
// Identity-locked multi-ref stills: same 3 refs as 36 (man / woman / her face).
// POSES TRACED FROM THE DEMO (outputs/frames @8fps) — the walk is a pass-by arc:
// frontal approach -> closer frontal -> profile crossing -> backs walking away ->
// distant backs -> turnaround -> close frontal return -> held stare.
// Camera: LOCKED static wide everywhere (the demo camera never moves).
// Wardrobe truth: woman is BAREFOOT, man wears dark shoes — baked into every preset.
// Run (from scripts/):
//   node 1-forest-stills.js all              # full 8-still 14s set (~$0.40)
//   node 1-forest-stills.js edge path hold  # subset by name
//   node 1-forest-stills.js                  # list presets
// Out: outputs/adv-still-forest-<name>-1k.png (16:9 plates for script 3)
// Next: eyeball faces/coats/count, then node 3-storyboard-forest-14s.js <stills...> 14 true
import { readFileSync, existsSync } from "node:fs";
import { submit, pollToDone, downloadAll, out } from "./flux/lib/bfl.js";

const man = out("man-crop.png");
const woman = out("woman-crop.png");
const womanFace = out("woman-face.png");
for (const p of [man, woman]) if (!existsSync(p)) throw new Error(`missing ${p} — run local/13 first`);
const REFS = [man, woman];
if (existsSync(womanFace)) REFS.push(womanFace);
const FACE_NOTE = REFS.length > 2
  ? "Image 3 is a close-up of her face — keep her exact eyes, nose, lips, blonde wavy hair. "
  : "";

function flatten(b) {
  const subs = (b.subjects ?? []).map((s) => `${s.description}, ${s.position}, ${s.action}`).join("; ");
  return (`${b.scene.setting}, ${b.scene.time ?? ""}, ${b.scene.mood ?? ""}. ${subs}. ` +
    `${b.style.medium ?? "photorealistic"}, ${b.style.technique ?? ""}. ` +
    `${b.technical.lighting ?? ""}, ${b.technical.composition ?? ""}, ${b.technical.camera ?? ""}. ` +
    `Maintain exact likeness of both people from the references, same clothes, exactly two people, no text.`)
    .replace(/\s+/g, " ").replace(/,\s*,/g, ",").trim();
}

// Camera LOCKED static wide in all 8 — subjects move through orientations.
const CAM = "locked static wide shot, camera never moves";
const MOON = "cold moonlight key left, deep shadow fill";

const PRESETS = {
  // f-001 (~0s): frontal approach, mid-distance.
  "edge": {
    scene: { setting: "dark horror forest at night, gnarled black trees, ground fog, faint moonlight through canopy", time: "night", mood: "dread, they enter walking toward the lens" },
    subjects: [
      { id: "man", description: "Image 1 is the capped man in beige bomber jacket and dark shoes, keep exact face, face half-hidden", position: "center-left, back three-quarter to camera", action: "mid-stride walking toward the camera" },
      { id: "woman", description: "Image 2 is the barefoot blonde woman in dark green velvet dress, keep exact face and wavy hair", position: "center-right foreground, facing the camera", action: "mid-stride walking toward the camera, dress moving" },
    ],
    style: { medium: "photorealistic cinematic still", technique: "natural moonlight, fog diffusion" },
    technical: { camera: CAM + ", medium-wide, full bodies visible", lighting: MOON, composition: "pair centered approaching, black trunks framing both sides" },
  },
  // f-017 (~2s): closer frontal, both facing lens.
  "entry": {
    scene: { setting: "deeper horror forest at night, first gnarled trunks closing around the walkers, ankle-high fog", time: "night", mood: "no way back" },
    subjects: [
      { id: "man", description: "Image 1 is the capped man in beige bomber jacket and dark shoes, keep exact face", position: "center-left, facing the camera", action: "mid-stride walking toward the camera" },
      { id: "woman", description: "Image 2 is the barefoot blonde woman in dark green velvet dress, keep exact face and wavy hair", position: "center-right, facing the camera", action: "mid-stride walking toward the camera" },
    ],
    style: { medium: "photorealistic cinematic still", technique: "natural moonlight, fog diffusion" },
    technical: { camera: CAM + ", medium two-shot", lighting: MOON, composition: "pair centered close, trunks tightening both sides" },
  },
  // f-033 (~4s): profile crossing frame-left, woman leads.
  "path": {
    scene: { setting: "narrow horror forest path at night, twisted trunks both sides, waist-high fog, faint lightning glow in clouds", time: "night", mood: "dread deepening, crossing past the lens" },
    subjects: [
      { id: "woman", description: "Image 2 is the barefoot blonde woman in dark green velvet dress, keep exact face and wavy hair, seen in left profile", position: "center, leading", action: "mid-stride walking left across the frame, gown swaying" },
      { id: "man", description: "Image 1 is the capped man in beige bomber jacket and dark shoes, keep exact face", position: "half behind her right shoulder", action: "following her line left across the frame" },
    ],
    style: { medium: "photorealistic cinematic still", technique: "natural moonlight, fog diffusion" },
    technical: { camera: CAM + ", side profile two-shot", lighting: MOON + ", lightning-glow rim", composition: "pair crossing left in profile, path leading ahead of them" },
  },
  // f-049+f-064 (~6-8s): backs walking away, man glances back.
  "glance": {
    scene: { setting: "same horror forest path at night, fog curling around roots, black canopy above", time: "night", mood: "something heard behind, not seen" },
    subjects: [
      { id: "woman", description: "Image 1 is the barefoot blonde woman in dark green velvet dress, keep exact wavy hair, seen from behind", position: "center-left, back to camera", action: "walking away from the camera into the dark" },
      { id: "man", description: "Image 2 is the capped man in beige bomber jacket and dark shoes, keep exact face", position: "center-right, back three-quarter", action: "walking away, head turned looking back over his shoulder toward the camera" },
    ],
    style: { medium: "photorealistic cinematic still", technique: "natural moonlight, fog diffusion" },
    technical: { camera: CAM + ", medium two-shot from behind", lighting: MOON, composition: "backs centered receding, his glance back is the sharp beat" },
  },
  // f-080 (~10s): distant small backs near the far tree wall, wide.
  "root": {
    scene: { setting: "horror forest path running far into blackness at night, dense tree wall ahead, fog pooled on wet earth", time: "night", mood: "small figures swallowed by the dark" },
    subjects: [
      { id: "woman", description: "Image 1 is the barefoot blonde woman in dark green velvet dress, keep exact wavy hair, seen from behind", position: "left of center, small in frame, back to camera", action: "walking away toward the far trees" },
      { id: "man", description: "Image 2 is the capped man in beige bomber jacket and dark shoes, seen from behind", position: "right of center beside her, small in frame", action: "walking away beside her" },
    ],
    style: { medium: "photorealistic cinematic still", technique: "natural moonlight, fog diffusion" },
    technical: { camera: CAM + ", wide shot, pair small", lighting: MOON + ", darkness swallowing distance", composition: "tiny pair centered-left walking into the black tree wall" },
  },
  // f-096 (~12s): turnaround — bodies half-turned back toward lens.
  "approach": {
    scene: { setting: "far end of the horror forest path at night, black trunks behind the walkers, fog drifting", time: "night", mood: "they turn, drawn back toward the lens" },
    subjects: [
      { id: "woman", description: "Image 1 is the barefoot blonde woman in dark green velvet dress, keep exact wavy hair, body half-turned", position: "center-left, turning", action: "pivoting back toward the camera" },
      { id: "man", description: "Image 2 is the capped man in beige bomber jacket and dark shoes, keep exact face, turning to face the lens", position: "center-right, turning", action: "pivoting back toward the camera" },
    ],
    style: { medium: "photorealistic cinematic still", technique: "natural moonlight, fog diffusion" },
    technical: { camera: CAM + ", medium-wide", lighting: MOON, composition: "pair centered mid-turn, dark trees walling behind them" },
  },
  // f-112 (~14s): close frontal return, man leads.
  "clearing": {
    scene: { setting: "horror forest path at night, fog waist-high, black canopy above, moon shaft falling", time: "night", mood: "they come back out of the dark" },
    subjects: [
      { id: "man", description: "Image 1 is the capped man in beige bomber jacket and dark shoes, keep exact face", position: "front-left, close, facing the camera", action: "mid-stride walking toward the camera" },
      { id: "woman", description: "Image 2 is the barefoot blonde woman in dark green velvet dress, keep exact face and wavy hair", position: "behind his right shoulder", action: "following toward the camera" },
    ],
    style: { medium: "photorealistic cinematic still", technique: "chiaroscuro moonlight" },
    technical: { camera: CAM + ", medium two-shot, closer", lighting: "moon shaft key from above-left, deep shadow fill", composition: "his face sharp foreground-left, her face behind-right" },
  },
  // Ending beat: stopped, held stare into the lens.
  "hold": {
    scene: { setting: "same moonlit horror forest path at night, fog drifting between the walkers and the black tree wall", time: "night", mood: "held breath, ending beat" },
    subjects: [
      { id: "man", description: "Image 1 is the capped man in beige bomber jacket and dark shoes, keep exact face", position: "left, chest-height, facing the camera", action: "stopped, staring into the lens" },
      { id: "woman", description: "Image 2 is the barefoot blonde woman in dark green velvet dress, keep exact face and wavy hair, readable through the dark", position: "right beside him, facing the camera", action: "stopped, staring into the lens" },
    ],
    style: { medium: "photorealistic cinematic still", technique: "chiaroscuro moonlight" },
    technical: { camera: CAM + ", chest-height two-shot", lighting: "moon shaft key from above-left, deep shadow fill", composition: "faces sharp center, black forest pressing in" },
  },
};

const args = process.argv.slice(2);
if (!args.length || args[0] === "--list") {
  console.log("presets (14s order):", Object.keys(PRESETS).join(" | "));
  console.log("run: node 1-forest-stills.js all   (or names)");
  process.exit(0);
}
const names = args[0] === "all" ? Object.keys(PRESETS) : args;
for (const n of names) if (!PRESETS[n]) throw new Error(`unknown preset '${n}' — pick: ${Object.keys(PRESETS).join(" | ")}`);

for (const n of names) {
  const prompt = `Image 1 is the man, Image 2 is the woman. ${FACE_NOTE}` + flatten(PRESETS[n]);
  console.log(`preset=${n} refs=${REFS.length}`);
  const sub = await submit("/v1/flux-3-image", {
    prompt,
    images: REFS.map((p) => readFileSync(p).toString("base64")),
    resolution: "1k",
    aspect_ratio: "16:9",
  });
  const done = await pollToDone(sub.polling_url, `still-${n}`, 6000);
  await downloadAll(done.result, out(`adv-still-forest-${n}-1k.png`));
  console.log(`saved adv-still-forest-${n}-1k.png`);
}
console.log("done — eyeball faces/coats/bare feet/count, then feed keepers to script 2.");
