// 7 — HEAVEN HALL stills (H1). Run first, REVIEW, then script 8.
// hall-wide (pure T2I, pinned by reveal) | coffin-close (woman-face, pinned by coffin) |
// talk-heaven (lead+friend faces, pinned by talk) | point (hall + backs, pinned by point).
// Run (from scripts/): node 7-heaven-stills.js [hall-wide|coffin-close|talk-heaven|point|all]
// Out: outputs/adv-still-h1-{...}-1k.png (~$0.05 each, first run only)
// Gate: CHECK her face on coffin-close; CHECK both faces on talk-heaven; CHECK pointing arm on point.
import { readFileSync, existsSync } from "node:fs";
import { submit, pollToDone, downloadAll, out } from "./flux/lib/bfl.js";

const lead = out("man-crop-2-256.png");
const friend = out("friend-face.png");
const motherFace = out("woman-face.png");
const demon = out("demon-ref.png");
const hallWide = out("adv-still-h1-hall-wide-1k.png");
for (const [n, p] of [["lead", lead], ["friend", friend], ["mother", motherFace], ["demon", demon]])
  if (!existsSync(p)) throw new Error(`missing ${p} (${n}) — restore from outputs/`);

const LEAD_WARD = "dark homespun wool coat with high collar, waistcoat, cravat, dark trousers, scuffed boots, worn dark cap pulled low";
const FRIEND_WARD = "patched linen shirt, worn leather vest, dark trousers, worn shoes, bareheaded with dark tousled hair, never a cap";
const MOTHER_DRESS = "ivory-white soft linen burial gown with long sleeves and high neck, no jewelry, hands folded at waist";

const STILLS = {
  "exit-empty": {
    refs: [], aspect: "16:9",
    prompt:
      "Medium-wide hall-side plate: a modest dark stone stairwell mouth centered, rough black opening " +
      "with worn steps rising black up inside it. The mouth is set in dense glowing cloud banks that fill " +
      "the frame left and right like walls, roiling white-gold clouds lit from within, sunburst glow " +
      "spilling soft from the cloud floor. High above the mouth, two tiny distant winged cupids wheeling " +
      "far in the glow — small, soft, blurred, never hero faces. Gate and cloud-wall only. " +
      "Photorealistic cinematic still. No people, no marble.",
  },
 "tunnel-empty": {
  refs: [], aspect: "16:9",
  prompt:
    "View from the bottom of a narrow dark stone stairwell, camera at the foot of the stairs looking " +
    "UP the staircase. The steps climb away from the lens, rising steeply into black darkness at the top " +
    "of the frame, the vertical faces of the steps facing the camera. Rough black stone walls close on " +
    "both sides, a low stone ceiling sloping up overhead along the climb. A warm white-gold glow comes " +
    "from behind and below the camera and lights the nearest steps and walls, fading to pure black " +
    "higher up. Enclosed, no sky, no clouds visible. Photorealistic cinematic still. No people, no marble.",
},
"exit-wowed-front": {
  refs: [out("adv-still-h1-exit-empty-1k.png"), lead, friend], aspect: "16:9",
  note: "Image 1 is the cloud-hall and the dark stairwell mouth: keep this exact camera position, framing, and environment. " +
    "Image 2 is the male lead: keep his exact face, cap, coat and build. " +
    "Image 3 is his friend: keep his exact face, coat and build. ",
  prompt:
    "Medium-wide shot from the same camera position as Image 1. Two men have just stepped out of the " +
    "dark stairwell mouth and are one pace into the glowing cloud hall, walking toward the lens. The " +
    "black stone mouth is visible behind them, centered. Soft white-gold cloud mist swirls around " +
    "their legs and hides the floor. Both faces are lifted toward the light, awed: the friend's mouth " +
    "open in wonder, the lead staring with suspicion creeping in. Warm glow lights their faces; the " +
    "stairwell behind them stays dark. Two tiny blurred cupids wheel far above in the glow. " +
    `The lead wears ${LEAD_WARD}; the friend wears ${FRIEND_WARD}, matching the references. ` +
    "Photorealistic cinematic still, shallow depth of field.",
},
"tunnel-faces": {
  refs: [out("adv-still-h1-tunnel-empty-1k.png"), lead, friend], aspect: "16:9",
  note: "Image 1 is the stairwell seen from the bottom looking up: keep this exact space and camera position, " +
    "stairs climbing away from the lens into darkness, stone walls close on both sides, low stone ceiling. " +
    "Image 2 is the male lead: keep his exact face, cap, coat and build. " +
    "Image 3 is his friend: keep his exact face, coat and build. ",
  prompt:
    "Same camera position as Image 1, at the foot of the stairs looking up. Two men are coming down " +
    "the stairs toward the lens, facing the camera, caught mid-step, close and large in frame, chest-up. " +
    "The staircase climbs up behind them into black darkness, showing where they came from. The friend " +
    "is a step lower and nearer the lens, the lead one step higher and slightly offset behind him. " +
    "Stone walls brush their shoulders and the low ceiling is just above their heads. Both faces are " +
    "fully visible and lit by the warm white-gold glow from the camera side, both angled DOWN toward " +
    "the steps below, eyes looking down where they tread. Both mouths closed, lips " +
    "relaxed. The friend's downcast eyes are curious, just beginning to notice the glow rising from below; " +
    "the lead's brow is slightly drawn, wary and watchful of the steps. " +
    `The lead wears ${LEAD_WARD}; the friend wears ${FRIEND_WARD}, matching the references. ` +
    "Photorealistic cinematic still, shallow depth of field.",
},
 "hall-wide": {
  refs: [out("adv-still-h1-exit-empty-1k.png")], aspect: "16:9",
  note: "Image 1 is the cloud-hall: match its look exactly, with dense glowing white-gold cloud banks, " +
    "the same soft light and the same sunburst glow. Use it for style only. In this shot the floor is " +
    "polished white marble instead of cloud, and the camera is deeper inside the hall, facing down its length. ",
  prompt:
    "Extreme-wide static cinematic shot down the length of a vast cloud hall, vast empty foreground dominating. " +
    "The floor is polished white marble, with a thin layer of luminous mist drifting low across it and soft " +
    "reflections of the glow in the stone. Dense roiling white-gold cloud banks rise on both sides like walls and " +
    "recede toward a bright sunburst glow at the far end. Far in the distance at the far end of the hall, tiny " +
    "in frame at the center near the sunburst glow, a glass coffin lies flat on the marble floor, a small sleeping " +
    "woman figure barely visible inside. Beside the coffin stands a tiny tall dark human-shaped silhouette, upright " +
    "and perfectly still, with two pinprick ember-orange glowing eyes. Emphasize immense distance and scale: empty " +
    "marble expanse in the foreground, coffin and silhouette small and remote. Soft glowing light, the same palette " +
    "as Image 1. Photorealistic cinematic still, deep depth of field, sharp focus throughout.",
},
 "hall-wall": {
  refs: [out("adv-still-h1-exit-empty-1k.png"), out("adv-still-h1-hall-wide-1k.png")], aspect: "16:9",
  note: "Image 1 is the cloud-hall style: match its white-gold banks, soft light, sunburst glow. " +
    "Image 2 is the wide hall: keep its exact far coffin and silhouette — same tiny scale, same far-center " +
    "position near the glow. Generate hall-wide first. ",
  prompt:
    "Wide cinematic still inside the same cloud hall, polished white marble floor with thin low mist and " +
    "soft reflections. Right two-thirds of frame filled by a close glowing white-gold cloud bank, soft and " +
    "luminous. Left third opens as a gap down the hall length: dense cloud-bank walls converging to the same " +
    "bright sunburst glow at the far end. Far in that gap, tiny at far center near the glow, a glass coffin " +
    "lies flat on the marble with a small sleeping figure inside, beside it a tiny still dark silhouette " +
    "with two pinprick ember-orange eyes. Same palette and light as Image 1, same far figures as Image 2. " +
    "Photorealistic cinematic still, deep depth of field, sharp focus throughout.",
},
  "coffin-close": {
    refs: [motherFace], aspect: "16:9",
    note: "Image 1 is her face — keep her exact eyes, nose, lips, blonde wavy hair, asleep and at peace. " +
      "Medium-close, not macro. Dress locked for all heaven coffin shots. Background from description only. ",
    prompt:
      "Medium-close through curved glass, head and torso to waist visible with breathing room: the same blonde " +
      `woman asleep inside a glass coffin, wearing ${MOTHER_DRESS}, serene and preserved, clear glass with no ` +
      "fog, glass frame visible at the sides. The coffin rests on the polished white marble floor, white marble " +
      "visible in the foreground with soft reflections. Behind, softly blurred white-gold glow and luminous mist " +
      "only, no hall architecture. Photorealistic cinematic still. Exactly one sleeping woman, no silhouette, " +
      "no other people, no text.",
  },
  "talk-heaven": {
    refs: [lead, friend], aspect: "16:9",
    note: "Image 1 is the male lead — keep his exact face, cap, coat and build. " +
      "Image 2 is his friend — keep his exact face, coat and build. ",
    prompt:
      `He wears ${LEAD_WARD}; his friend wears ${FRIEND_WARD} — same clothes as the references, no substitutions. ` +
      "Close two-shot in blinding white light: the friend turning, breathless and awed, mouth open mid-question; " +
      "the lead beside him silent, eyes narrowing as he scans for the catch, suspicious in paradise. " +
      "White marble glow all around, no shadows. Photorealistic cinematic still, eye-level close two-shot. " +
      "Exactly two men, no text.",
  },
  "betrayal": {
  refs: [lead, friend, out("adv-still-h1-exit-empty-1k.png")], aspect: "16:9",
  note: "Images 1-2 are the two men — keep their exact faces, builds and clothes. Image 3 donates cloud surround, " +
    "light and mist like hall-wide — no mouth, no coffin, no silhouette, no figure. ",
  prompt:
    `High oblique view looking slightly down-hall over polished white marble, dense glowing white-gold cloud banks ` +
    `surrounding both sides like Image 3, sunburst glow ahead, thin mist low, cloud banks only as walls, no columns, ` +
    `no pillars, no poles, no architecture. Only two men mid-frame: the friend recoiling off balance; the male lead ` +
    `behind him, both hands on his back mid-shove, arms fully extended, betrayal unmistakable. Soft contact shadows ` +
    `beneath both men on the marble, grounding them. ` +
    `He wears ${LEAD_WARD}; his friend wears ${FRIEND_WARD} — same clothes as the references. ` +
    `Exactly two human men, no coffin, no silhouette, no smoke. No text.`
},
  "betrayal-shadow": {
  refs: [lead, friend, out("adv-still-h1-exit-empty-1k.png")], aspect: "16:9",
  note: "Images 1-2 are the two men — keep their exact faces, builds and clothes. Image 3 donates cloud surround, " +
    "light and mist — no mouth, no coffin, no silhouette. ",
  prompt:
    `High oblique view over the same polished white marble with dense glowing white-gold cloud banks surrounding ` +
    `both sides like Image 3, sunburst glow ahead, thin mist, cloud banks only as walls, no columns, no pillars, ` +
    `no poles, no architecture. The friend on his knees, bowed under the male lead's hand pressing heavy on his ` +
    `shoulder; the lead stands over him, other arm hanging empty. Soft contact shadows beneath knees, feet and ` +
    `standing figure, marble reflection dimmed under bodies. ` +
    `He wears ${LEAD_WARD}; his friend wears ${FRIEND_WARD} — same clothes as the references. ` +
    `Exactly two human men, no coffin, no silhouette, no smoke, no other figures. No text.`
},
  "demon-cloud": {
  refs: [demon, out("adv-still-h1-exit-empty-1k.png")], aspect: "16:9",
  note: "Image 1 is the smoke figure — keep its exact emaciated body, ember cracks, ember eyes. Image 2 " +
    "donates cloud-hall light, mist and palette only — no mouth, no architecture. No baroque, no gold frames. ",
  prompt:
    "Eye-level full-body: the same tall emaciated figure of living black smoke standing motionless on polished " +
    "white marble, dense glowing white-gold cloud banks surrounding both sides, sunburst glow ahead, thin mist low, " +
    "cloud banks only as walls, no columns, no pillars, no poles. Soft contact shadow beneath its feet. Same ember " +
    "cracks, same ember eyes. Photorealistic cinematic still. Exactly one figure, no people, no text.",
},
  "kneel-front": {
  refs: [friend, demon, out("adv-still-h1-exit-empty-1k.png")], aspect: "16:9",
  note: "Image 1 is the friend — keep his exact face, build and clothes, kneeling small center, looking UP past the lens. " +
    "Image 2 is the smoke figure — use only its black smoke texture, ember tone and shadow look for the foreground shadow/tendrils, not a full figure. " +
    "Image 3 donates cloud-hall light, mist and palette only — no mouth, no figure. ",
  prompt:
    "High demon-POV looking down 30 degrees over polished white marble: the friend small in center on his knees, body in 3/4, " +
    "head tilted up staring past the lens in terror, mouth open in a gasp, hands half-raised defensive, soft contact shadows " +
    "beneath knees. A long dark living shadow stretches from the bottom foreground (camera side) across the marble and over him, " +
    "edges smoking with thin black tendrils curling in from the frame edges. Dense glowing white-gold cloud banks blurred behind, " +
    "thin mist low, cloud banks only as walls, no columns, no pillars, no poles, faint pale reflection dimming under the shadow. " +
    `He wears ${FRIEND_WARD} — same clothes as the reference. ` +
    "Photorealistic cinematic still, shallow depth of field. Exactly one kneeling man plus shadow presence, no coffin, no other people, no text."
},
  "felled": {
  refs: [friend, demon, out("adv-still-h1-exit-empty-1k.png")], aspect: "16:9",
  note: "Image 1 is the friend — keep his exact face, build and clothes. Image 2 is the smoke figure — use only its soft dark mist " +
    "tone for a gentle shadow veil, not a full figure. Image 3 donates cloud-hall light, mist and palette only. Serene, non-violent, no injury. ",
  prompt:
    "Same high viewpoint looking down gently, moved 2 steps closer: the friend resting peacefully on his side center on polished white marble, " +
    "settled on one hip with cheek near the marble, one arm extended softly toward the lens, legs bent relaxed, mouth softly parted, eyes half-open " +
    "serene and unfocused gazing up past the lens, skin pale in soft light, clothes softly settled from rest. A soft ribbon of warm gold light rises " +
    "gently from his chest and floats UP toward the soft glow above, curling delicately. A soft translucent shadow veil from the foreground rests lightly " +
    "over the marble near him, thin mist tendrils soft in the air, marble reflection softened under the veil. Same blurred white-gold banks behind, thin mist low, no columns. " +
    `He wears ${FRIEND_WARD}, same clothes as the reference. ` +
    "Photorealistic cinematic still, shallow depth of field, peaceful fainting, no blood, no wound, no pain. One resting man plus soft mist veil, no text.",
},
  "coffin-open": {
  refs: [out("adv-still-h1-coffin-close-1k.png"), out("adv-still-h1-exit-empty-1k.png")], aspect: "16:9",
  note: "Image 1 is the closed glass coffin — keep its exact glass coffin, frame, marble base and camera family. Image 2 " +
    "donates cloud-hall light, mist and palette only — no mouth, no figure, no architecture. ",
  prompt:
    "Tight eye-level close-up, same glass coffin as Image 1 now open and empty: clear glass top lid removed and set " +
    "aside leaning against the base, open top, ivory burial gown folds still settled inside, polished white marble " +
    "foreground with soft reflections filling the lower third. Coffin fills 70% of frame, head-end close to lens. " +
    "Behind, softly blurred white-gold glow and luminous mist only like Image 2, no hall architecture, no columns, " +
    "no sunburst. Photorealistic cinematic still, shallow depth of field, sharp on glass edge and empty folds. " +
    "No people, no text.",
},
  "reunion": {
  refs: [out("adv-still-h1-coffin-open-1k.png"), motherFace, lead], aspect: "16:9",
  note: "Image 1 is the open glass coffin prop + marble + camera only — keep its exact coffin, lid position, marble base and light, " +
    "mother wakes INSIDE it, lead kneels OUTSIDE beside it, never inside it. Image 2 is her face — keep exact eyes, nose, lips, " +
    "blonde wavy hair. Image 3 is the lead — keep his exact face, dark cap, dark wool coat and build. ",
  prompt:
    "Eye-level medium-close beside the open coffin, natural wake moment: mother sitting up INSIDE the empty-opened glass coffin, " +
    "upper body risen above the rim, turning right, unsteady, hands braced on the rim; the lead kneeling on the polished white marble " +
    "OUTSIDE beside the coffin to her right, knees and boots on marble outside the coffin footprint, leaning in to her eye level, " +
    "steadying her by the upper arm, eye contact, faces large in frame. Coffin low in frame with lid set aside leaning against the base. " +
    `She wears ${MOTHER_DRESS}; he wears ${LEAD_WARD} — no beige trench, no plaid lining, no substitutions. ` +
    "Background only softly blurred white-gold mist, no columns, no architecture, clouds defocused to bokeh. Photorealistic " +
    "cinematic still, shallow depth of field. Exactly two people: one woman sitting up inside an open coffin, one man kneeling outside beside it, no smoke, no text.",
},
  "point": {
    refs: [hallWide, lead, friend], aspect: "16:9",
    note: "Image 1 is the white hall with the far bier — keep its exact architecture and light. " +
      "Images 2-3 are the two men — keep their exact coats and builds, seen from behind, small in frame. ",
    prompt:
      "Same hall as Image 1: add the two men small in the foreground, seen from behind, the friend's arm " +
      "extended pointing across the hall to the far bier with its glass coffin. Vast glowing distance " +
      "between them and it. Photorealistic cinematic still, eye-level wide shot. Exactly two men, no text.",
  },
};

const args = process.argv.slice(2);
const names = !args.length || args[0] === "all" ? Object.keys(STILLS) : args;
for (const n of names) if (!STILLS[n]) throw new Error(`unknown '${n}' — pick: ${Object.keys(STILLS).join(" | ")}`);

for (const n of names) {
  const p = out(`adv-still-h1-${n}-1k.png`);
  if (existsSync(p)) { console.log(`reuse ${p}`); continue; }
  const s = STILLS[n];
  const refs = s.refs;
  for (const r of refs) if (!existsSync(r)) throw new Error(`missing ${r} — generate it first`);
  console.log(`still=${n} refs=${refs.length}`);
  const sub = await submit("/v1/flux-3-image", {
    prompt: (s.note ?? "") + s.prompt,
    ...(refs.length ? { images: refs.map((r) => readFileSync(r).toString("base64")) } : {}),
    resolution: "1k",
    aspect_ratio: s.aspect ?? "16:9",
  });
  const done = await pollToDone(sub.polling_url, `h1-still-${n}`, 6000);
  await downloadAll(done.result, p);
  console.log(`saved ${p}`);
}
console.log("done — REVIEW faces/point, then run: node 8-heaven-video.js");
