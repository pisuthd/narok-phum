// 1 — FOREST F1 stills: lead + friend talk beats + amulet close-up. Run first, REVIEW, then script 2.
// Cast: lead = man-crop-2-256.png | friend = friend-face.png (generate via 02 first, see below)
// | mother miniature = woman-face.png (amulet only).
// Run (from scripts/): node 1-forest-stills.js [talk-a|talk-b|amulet|all]
// Out: outputs/adv-still-f1-{talk-a,talk-b,amulet}-1k.png (~$0.05 each, first run only)
// Gate: CHECK both faces / coats / two-person count on talk-a/b before running script 2.
//
// FRIEND STILL (one-off, pure t2i — friend has no refs yet):
//   node flux/02-image-t2i-cheap.js "moonlit portrait of a young peasant man in his twenties, plain patched linen shirt and worn vest, dark tousled hair, open trusting expression with a hint of worry, cold moonlight key from the left, black forest bokeh behind, photorealistic cinematic still, chest up, face square to lens, exactly one person, no text" 768sq 1:1
//   then move outputs/02-t2i-768sq.png to outputs/friend-face.png
import { readFileSync, existsSync } from "node:fs";
import { submit, pollToDone, downloadAll, out } from "./flux/lib/bfl.js";

const lead = out("man-crop-2-256.png");
const friend = out("friend-face.png");
const motherFace = out("woman-face.png");
for (const [n, p] of [["lead", lead], ["mother", motherFace]])
  if (!existsSync(p)) throw new Error(`missing ${p} (${n}) — restore from outputs/`);
if (!existsSync(friend))
  throw new Error(`missing ${friend} — generate it first (see FRIEND STILL note at top of this file)`);

// Shared locks: same strings go in every preset below AND in script 2's prompts.
const LEAD_WARD = "dark homespun wool coat with high collar, waistcoat, cravat, dark trousers, scuffed boots, worn dark cap pulled low";
const FRIEND_WARD = "patched linen shirt, worn leather vest, dark trousers, worn shoes, bareheaded with dark tousled hair, never a cap";
const FOREST = "black forest at night, gnarled trunks closing both sides, waist-high mist over dead leaves, faint cold moonlight through the canopy";

const STILLS = {
  "talk-a": {
    refs: [lead, friend],
    note: "Image 1 is the male lead — keep his exact face. Image 2 is his friend — keep his exact face. ",
    prompt:
      `He wears ${LEAD_WARD}; his friend wears ${FRIEND_WARD}. ` +
      `${FOREST}, narrow path, exactly two men. ` +
      "Eye-level medium two-shot tracking beside them, full bodies readable: the friend mid-stride, " +
      "head turned toward the lead, mouth open mid-question; the lead walking steadily beside him, " +
      "eyes fixed ahead into the dark, jaw tight, an iron lantern carried in his left hand, " +
      "its warm flame glowing on both their faces. " +
      "Photorealistic cinematic still, cold moonlight key left, warm lantern fill on faces. " +
      "Pair centered on the path, trunks framing both sides, exactly two men, no text.",
  },
  "talk-b": {
    refs: [lead, friend],
    note: "Image 1 is the male lead — keep his exact face. Image 2 is his friend — keep his exact face. ",
    prompt:
      `He wears ${LEAD_WARD}; his friend wears ${FRIEND_WARD}. ` +
      `${FOREST}, a moon shaft falling through the canopy, exactly two men. ` +
      "Eye-level chest-height two-shot, closer than talk-a: the lead in right foreground profile, " +
      "answering without turning, gaze fixed into the dark ahead; the friend behind him left, slightly soft, " +
      "listening, hopeful and unsuspecting. " +
      "Photorealistic cinematic still, chiaroscuro moonlight, moon shaft key from above-left, " +
      "warm lantern glow rising from the iron lantern in his left hand onto their faces. " +
      "Lead sharp right, friend soft left, black forest pressing in, exactly two men, no text.",
  },
  "amulet": {
    refs: [motherFace],
    note: "Image 1 is a painted miniature of her face — keep her exact eyes, nose, lips, blonde wavy hair. ",
    prompt:
      "Forest floor close-up at night: a braided cord amulet with a brass locket sprung open " +
      "lying in dead leaves and cold earth, the painted miniature inside catching a shaft of cold moonlight. " +
      "Photorealistic cinematic still, macro shallow focus, low close-up on the locket, leaves falling to black. " +
      "No people, no text.",
  },
};

const args = process.argv.slice(2);
const names = !args.length || args[0] === "all" ? Object.keys(STILLS) : args;
for (const n of names) if (!STILLS[n]) throw new Error(`unknown '${n}' — pick: ${Object.keys(STILLS).join(" | ")}`);

for (const n of names) {
  const p = out(`adv-still-f1-${n}-1k.png`);
  if (existsSync(p)) { console.log(`reuse ${p}`); continue; }
  const s = STILLS[n];
  console.log(`still=${n} refs=${s.refs.length}`);
  const sub = await submit("/v1/flux-3-image", {
    prompt: s.note + s.prompt,
    images: s.refs.map((f) => readFileSync(f).toString("base64")),
    resolution: "1k",
    aspect_ratio: "16:9",
  });
  const done = await pollToDone(sub.polling_url, `f1-still-${n}`, 6000);
  await downloadAll(done.result, p);
  console.log(`saved ${p}`);
}
console.log("done — REVIEW faces/coats/count on all stills, then run: node 2-forest-video.js");
