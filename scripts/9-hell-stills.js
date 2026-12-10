// 9 — HELL escape stills. Run first, REVIEW, then script 10.
// escape-pair: mother + son tight chest-up (white-gold heaven light), pinned by escape video.
// causeway: hell env plate AFTER hell-drop — asymmetric broken white-marble slabs over lava
//   (hell-drop ending is all lava; escape needs marble to walk on). Refs: hell-drop-end.png
//   (lava/banks/ember light only, no demon) + exit-empty (soft exit glow only, no mouth).
//   Recommended next: hell pair still on the causeway, ref'd from this plate.
// causeway-2: REVERSE angle of causeway-1 (camera at exit end looking back into dark hell —
//   demon-chase side). Reverse-edit from causeway-1 ref: same slabs, glow behind camera. EMPTY plate
//   (no demon figure yet — demon decision deferred; texture-only smoke wisps from demon-ref).
// escape-causeway: mother + lead ON causeway-1 slabs about to escape toward the exit glow
//   (refs: mother face + lead face/cap/coat — wardrobe constants below, identical to escape-pair —
//   + causeway-1 plate for exact slab/lava/glow geography). Pins script10 causeway-escape boards
//   (same voice anchor/line as escape boards: lead "Let's leave this place.").
// chase-causeway2: REVERSE-angle reveal — trio on causeway-2 (exit-end camera looking back to volcano):
//   mother+lead foreground running TOWARD lens (heads turned back), demon background center walking slabs
//   toward lens, volcano behind. Pins script10 chase board (demon "You can't leave.").
// tunnel-escape: mother+lead BACKS running UP the tunnel stairwell (tunnel-empty geography, light inverted:
//   bright surface daylight flooding DOWN from top opening, hell-dark/ember below). Refs: tunnel-empty plate
//   + mother/lead faces. Pins script10 tunnel-escape board (tracking follow up, no speech).
// tunnel-block/-sep + surface-mother (ending, 30s budget): friend returns demon-zombie ember eyes in tunnel
//   blocking lead; lead holds him while mother escapes up; surface = crack-b hall, roots seal hole (gate gone),
//   mother alone. Refs reuse tunnel-escape/crack-b plates. Pins script10 same-name boards.
// tunnel-shock: close faces pin 2 for tunnel-block video (2-pin hard cut wide -> shocked lead/mother fronts).
// Run (from scripts/): node 9-hell-stills.js [causeway|causeway-2|escape-causeway|chase-causeway2|tunnel-escape|tunnel-block|tunnel-shock|tunnel-sep|tunnel-demon|surface-mother|surface-cry|escape-pair|all]
// Out: outputs/adv-still-h1-{causeway,causeway-2,escape-causeway,chase-causeway2,tunnel-escape,tunnel-block,tunnel-shock,tunnel-sep,tunnel-demon,surface-mother,surface-cry,escape-pair}-1k.png (~$0.05 each, first run only)
// Gate: CHECK both faces vs refs, CHECK wardrobe constants, CHECK causeway asymmetry/slab sizes, CHECK causeway-2
//   is truly REVERSED (large slab distant, dark VOLCANO at far end — no bright light/glow at the end, no demon
//   figure), then run video.
import { readFileSync, existsSync } from "node:fs";
import { submit, pollToDone, downloadAll, out } from "./flux/lib/bfl.js";

const lead = out("man-crop-2-256.png");
const motherFace = out("woman-face.png");
for (const [n, p] of [["lead", lead], ["mother", motherFace]])
  if (!existsSync(p)) throw new Error(`missing ${p} (${n}) — restore from outputs/`);

const LEAD_WARD = "dark homespun wool coat with high collar, waistcoat, cravat, dark trousers, scuffed boots, worn dark cap pulled low";
const MOTHER_DRESS = "ivory-white soft linen burial gown with long sleeves and high neck, no jewelry";
const FRIEND_WARD = "patched linen shirt, worn leather vest, dark trousers, worn shoes, bareheaded with dark tousled hair, never a cap";

const STILLS = {
  "escape-pair": {
    refs: [motherFace, lead, out("adv-still-h1-exit-empty-1k.png")], aspect: "16:9",
    note: "Image 1 is her face — keep her exact eyes, nose, lips, blonde wavy hair, 3/4 over-shoulder to lens. " +
      "Image 2 is the lead — keep his exact face, dark cap, dark wool coat and build, 3/4 over-shoulder to lens. " +
      "Image 3 donates cloud-hall light, mist and palette only — no mouth, no coffin, no figure. ",
    prompt:
      "Tight eye-level chest-up two-shot, both already standing upright mid-step, bodies angled away from lens, " +
      "heads turned back over the shoulder past the lens in a freeze, faces 3/4 to camera fully visible large in frame, scared and alert. " +
      "Softly blurred white-gold mist only behind like Image 3, no columns, no architecture, no coffin in frame. Living shadow stay on the far. Mother on the left " +
      `in ${MOTHER_DRESS}, mid-step, head turned back, eyes wide past lens; ` +
      "the lead on the right " +
      `in ${LEAD_WARD}, half a step ahead, head turned back, urgent, eyes past lens. ` +
      "Soft contact glow on faces, shallow depth of field. Photorealistic cinematic still. " +
      "Exactly two standing people looking back past lens, no demon in frame, no coffin, no smoke, no text.",
  },
  "causeway": {
    refs: [out("hell-drop-end.png"), out("adv-still-h1-exit-empty-1k.png")], aspect: "16:9",
    note: "Image 1 donates the hell environment ONLY — lava lake, dark red-black cloud banks, ember light and " +
      "haze. No demon, no figure, no people from it. Image 2 donates ONLY the soft white-gold exit glow and " +
      "luminous mist at the far end — no stairwell mouth, no architecture, no figure. ",
    prompt:
      "Wide eye-level hell landscape in the same palette as Image 1: an ASYMMETRIC broken causeway of tilted " +
      "white marble slabs zigzags from the lower-left foreground across the lava toward a soft white-gold glowing " +
      "mist gap far background-right like Image 2. Slabs are unequal sizes and heights, cracked with thin " +
      "ember-orange seams, wide lava gaps between some slabs, one slab tilted steeply, a half-sunk slab " +
      "mid-crossing, no straight symmetric path, no bridge rails, no columns, no architecture. Lava glows between " +
      "and beneath the slabs, heat shimmer rising, ash drift low, dark red-black banks behind. The foreground slab " +
      "is large and flat enough for two people to stand on. Photorealistic cinematic still, deep depth of field. " +
      "No people, no demon, no figures, no text.",
  },
  "causeway-2": {
    refs: [out("adv-still-h1-causeway-1k.png"), out("demon-ref.png")], aspect: "16:9",
    note: "Image 1 is the causeway plate — keep its exact cracked white marble slabs, ember seams, lava lake, " +
      "dark red-black banks and haze, but REVERSE the camera to the opposite end. Image 2 donates ONLY its " +
      "black smoke wisp texture and ember crack tone for thin wisps at the slab edges — no figure, no body, " +
      "no face from it. ",
    prompt:
      "Same broken marble causeway over lava as Image 1, seen from the OPPOSITE end: camera at the far exit end, " +
      "soft warm light from behind camera rim-lighting the slab tops, looking BACK along the slabs toward a " +
      "towering black volcano dominating the far background. The volcano is a dark silhouette mass with thin " +
      "glowing ember cracks on its slopes, an ash column boiling from its crater, lava rivers at its base feeding " +
      "the lake — the far end stays dark, lit only by thin ember cracks and lava, no bright light or glow at the " +
      "end. The slabs recede diagonally from a small slab corner in the lower-right foreground toward the large " +
      "slabs at the volcano's base far background-left, unequal cracked slabs with thin ember-orange seams, lava " +
      "glowing between and beneath them, heat shimmer and ash mist low, thin black smoke wisps curling at slab " +
      "edges. No straight symmetric path, no rails, no columns, no architecture. Deep depth of field, " +
      "photorealistic cinematic still. No people, no demon, no figures, no text.",
  },
  "escape-causeway": {
    refs: [out("adv-still-h1-causeway-1k.png"), motherFace, lead], aspect: "16:9",
    note: "Image 1 is the causeway plate — keep its exact cracked marble slabs, lava lake, dark banks, haze and " +
      "exit glow upper-right; camera stays BEHIND the figures on its large foreground slab, looking along the " +
      "slab path toward the glow. Image 2 is her face — keep her exact eyes, nose, lips, blonde wavy hair for " +
      "her back-turned head. Image 3 is the lead — keep his exact face, dark cap, dark wool coat and build for " +
      "his back-turned head, coat seen from behind. ",
    prompt:
      "Eye-level shot from directly BEHIND mother and lead on the causeway from Image 1: their BACKS fill the " +
      "lower-center foreground — the back of her ivory gown and the back of her blonde head on the left, the " +
      "back of his dark wool coat and the back of his worn cap on the right — both mid-stride walking AWAY from " +
      "the lens along the slabs toward the exit glow upper-right, backs to lens throughout, bodies never turned " +
      "toward camera. Mother " +
      `in ${MOTHER_DRESS} seen from behind, stepping away toward the glow; ` +
      "the lead half a step ahead " +
      `in ${LEAD_WARD} seen from behind, urgent. ` +
      "Both heads twist back over their shoulders toward the lens, faces seen only in back-turned three-quarter, " +
      "eyes looking back past lens toward the demon behind camera, scared and alert, about to run. Soft contact " +
      "shadows on the cracked slab beneath their feet, lava glow rim-lighting gown hem and boots from " +
      "below-left, exit glow rim from upper-right, heat shimmer and ash drift low. Photorealistic cinematic " +
      "still, shallow depth of field. Exactly two people seen from behind walking away, heads turned back, no " +
      "frontal bodies, no demon in frame, no coffin, no smoke figure, no text.",
  },
  "chase-causeway2": {
    refs: [out("adv-still-h1-causeway-2-1k.png"), motherFace, lead, out("demon-ref.png")], aspect: "16:9",
    note: "Image 1 is the causeway-2 plate — keep its exact cracked marble slabs receding lower-right to " +
      "background-left, lava lake, dark volcano with ember cracks and ash column at the far end, camera at the " +
      "exit end looking back. Image 2 is her face — keep her exact eyes, nose, lips, blonde wavy hair. Image 3 " +
      "is the lead — keep his exact face, dark cap, dark wool coat and build. Image 4 is the smoke figure — " +
      "keep its exact emaciated body, ember cracks and ember eyes. ",
    prompt:
      "Wide eye-level shot from the exit end of the causeway from Image 1 looking back toward the volcano: in " +
      "the foreground mother and lead RUN toward the lens on the nearest marble slabs, fronts three-quarter, " +
      "mid-stride running, feet striking slab centers, heads turned back over their shoulders looking back into " +
      "depth at the figure behind them. Mother on the left " +
      `in ${MOTHER_DRESS}, running toward lens, head turned back; ` +
      "the lead on the right half a pace ahead " +
      `in ${LEAD_WARD}, running toward lens, head turned back. ` +
      "Far behind them center-frame on the receding slabs before the volcano, the same tall smoke figure from " +
      "Image 4 walks toward the lens at a steady unhurried pace, smaller in frame, ember cracks glowing, black " +
      "smoke boiling off him. Soft contact shadows under all feet on cracked slabs, lava glow between slabs, " +
      "heat shimmer and ash drift low, volcano ash column behind. Photorealistic cinematic still, deep depth of " +
      "field. Exactly three figures: two running people and one smoke demon, every foot on white marble slabs, " +
      "no other people, no text.",
  },
  "tunnel-escape": {
    refs: [out("adv-still-h1-tunnel-empty-1k.png"), motherFace, lead], aspect: "16:9",
    note: "Image 1 is the tunnel plate — keep its exact narrow black stone stairwell, steep worn steps, close " +
      "stone walls and low ceiling, camera at the foot looking up;  " +
      "lower steps fall dark with a faint ember glow at " +
      "the bottom edge behind camera. Image 2 is her face, Image 3 is the lead — keep exact faces/cap/coat for " +
      "their back-turned heads, seen from behind. ",
    prompt:
      "Eye-level shot from the foot of the narrow stone stairwell from Image 1 looking UP: backs of mother and " +
      "lead fill the lower-center foreground mid-stride RUNNING UP the steep worn stone steps away from lens " +
      "the back of her ivory gown and blonde head on the left, " +
      "the back of his dark wool coat and worn cap on the right, backs to lens throughout, feet striking step " +
      "centers. Mother " +
      `in ${MOTHER_DRESS} seen from behind, running up toward the light; ` +
      "the lead half a step ahead " +
      `in ${LEAD_WARD} seen from behind, urgent. ` +
      "Both heads twist back over their shoulders glancing down toward lens, faces seen only in back-turned " +
      "three-quarter, scared and urgent. Rough black stone walls close on both sides, low stone ceiling sloping " +
      "overhead along the climb and " +
      "falling off to dark shadow on the lower steps with a faint ember glow at the bottom edge. Photorealistic " +
      "cinematic still, shallow depth of field. Exactly two people seen from behind running up, no demon in " +
      "frame, no text.",
  },
  "tunnel-block": {
    refs: [out("adv-still-h1-tunnel-escape-1k.png"), out("friend-face.png"), out("demon-ref.png")], aspect: "16:9",
    note: "Image 1 is the tunnel-escape plate — keep its exact narrow stone stairwell, steps, close walls, low " +
      "ceiling, " +
      "Image 2 is the friend who turns into demon with ember eyes — keep his build, dark tousled hair and patched clothes. Image 3 is the smoke " +
      "figure — this to referece how the friend looks like ",
    prompt:
      "Same tunnel stairwell as Image 1, camera at foot looking up: mid-stairs center, standing FULL-BODY " +
      "head-to-feet on the steps square in the path blocking the surface light, the friend returned changed — same young man in " +
      `${FRIEND_WARD} now torn and ashen, skin grey-pale, black smoke wisps curling off his shoulders and ` +
      "edges, glowing ember-orange eyes in his shadowed face staring DOWN at the pair below, head lowered " +
      "tilted down toward them chin down, eyes under brow fixed on them, arms hanging " +
      "loose, utterly still and creepy. Below him on the lower steps the mother and lead from Image 1 halted " +
      "from behind, looking up at him, frozen mid-step around bottom of the frame. Rough stone walls close both sides, bright shaft from " +
      "top rimming the standing figure, faint ember glow from below behind camera. Exactly three figures: one " +
      "standing demon-friend blocking, two people below from behind and could see only upper torso, no text.",
  },
  "tunnel-shock": {
    refs: [out("adv-still-h1-tunnel-escape-1k.png"), lead, motherFace,], aspect: "16:9",
    note: "Image 1 is the tunnel-escape plate — keep exact narrow stone stairwell, steps, close walls and " +
      "surface shaft from top. Image 2 is the lead — keep exact face, dark cap, coat. Image 3 is her face — " +
      "keep exact eyes, nose, lips, blonde wavy hair. ",
    prompt:
      "Close chest-up shot from the foot of the stairwell looking UP at fronts: the lead large center frame " +
      "facing uphill toward camera, face fully visible in shocked horror — eyes wide up at him overhead, mouth " +
      "parted, breath caught, seeing the changed friend above; mother behind his right shoulder smaller, also " +
      "front facing uphill, shocked gasp, eyes wide up. Lead " +
      `in ${LEAD_WARD} front, cap on; mother behind in ${MOTHER_DRESS}. ` +
      "Top frame edge blurred black smoke wisps and two glowing ember-orange eyes out of focus above them (the " +
      "blocking figure overhead, off-frame), rough stone walls tight both sides, surface shaft rimming their " +
      "heads from above, faint ember glow from below. Photorealistic cinematic still, shallow depth of field on " +
      "faces. Exactly two people fronts close, demon presence only as ember eyes/smoke at top edge, no text.",
  },
  "tunnel-sep": {
    refs: [out("adv-still-h1-tunnel-block-1k.png"), lead, motherFace], aspect: "16:9",
    note: "Image 1 is the tunnel-block still — keep its exact stairwell, steps, walls, surface light shaft, " +
      "and its demon-friend figure (torn patched linen, ashen skin, ember-orange eyes, black smoke wisps). " +
      "Image 2 is the lead — keep exact face, cap, coat. Image 3 is her face — keep exact eyes, nose, lips, " +
      "blonde wavy hair. Run tunnel-block still first — this preset anchors on it. ",
    prompt:
      "Same tunnel stairwell as Image 1, camera at foot looking up: center-left mid-stairs the lead TURNED " +
      "FRONT three-quarter grappling the changed friend — both hands gripping the friend's chest and shoulder, " +
      "shoving him BACK against the LEFT WALL and pinning him there; the friend-demon of Image 1 pinned to " +
      "the left wall struggling, ember-orange eyes glowing, black smoke wisps curling off him, one arm pushing " +
      "back against lead's grip. Mother mid-run up close against the RIGHT WALL past them on upper steps, " +
      `in ${MOTHER_DRESS}, running up away from lens toward surface light at top, back three-quarter to lens, ` +
      "head turned back glance down at lead. Lead " +
      `in ${LEAD_WARD} front three-quarter facing the friend-demon at left wall, muscles straining in the grapple. ` +
      "Bright surface shaft from top opening rimming mother's back and demon's smoke edges, lower stairs dark " +
      "with faint ember glow. Exactly three figures, no text.",
  },
  "tunnel-demon": {
    refs: [out("adv-hell-tunnel-sepnew-last.png"), lead, out("friend-face.png")], aspect: "16:9",
    note: "Image 1 is the last frame of adv-hell-tunnel-sep-new-7s — keep its exact composition: lead " +
      "grappling the friend pinned against the LEFT brick wall lower-left foreground, black brick walls, " +
      "stairs right, surface light shaft top center. Image 2 is the lead — keep exact face, cap, coat. " +
      "Image 3 is the friend — keep his build, dark tousled hair (same young man pinned at wall). ",
    prompt:
      "Same composition as Image 1, camera locked at foot looking up wide: lower-left foreground the lead " +
      `still FIGHTING the friend pinned against the LEFT brick wall mid-grapple — lead in ${LEAD_WARD} front ` +
      "three-quarter bodies pressed to wall, one arm locked across the friend's chest, other hand clutching " +
      "the friend's wrist up near his face, both straining struggling; friend in " +
      `${FRIEND_WARD} torn and ashen slumped against the wall legs bent, head lowered chin down dark hair ` +
      "over lowered face, black smoke wisps curling off his head and shoulders, FIRST faint ember-orange " +
      "glow just beginning in his lowered eyes. Upper stairs EMPTY into the bright surface shaft (mother " +
      "gone up out of frame), no figure at top. Exactly two figures fighting at left wall, no mother, no text.",
  },
  "surface-cry": {
    refs: [out("adv-still-h1-surface-mother-1k.png"), motherFace], aspect: "16:9",
    note: "Image 1 is the surface-mother still — keep her exact face, blonde wavy hair, ivory gown dusted, same " +
      "ruined hall with gnarled roots behind. Image 2 is her face — keep exact eyes, nose, lips. ",
    prompt:
      "Close-up face shot, chest-up, in same ruined hall as Image 1: mother front three-quarter LARGE face " +
      "fully visible crying — tears tracking both cheeks, mouth trembling on a caught sob, wet eyes lifted " +
      `three-quarter past lens, blonde wavy hair damp strands on cheeks. She wears ${MOTHER_DRESS} dusted, ` +
      "plain gown neckline filling the lower frame. Behind her shoulders dark SEALED gnarled roots filling " +
      "the floor hole area blurred out of focus (gate gone, no opening), cold daylight from tall windows side, " +
      "peeling walls. Photorealistic cinematic still, shallow depth of field on wet face. Exactly one person, " +
      "no text.",
  },
  "surface-mother": {
    refs: [out("adv-still-p2-crack-b-1k.png"), motherFace], aspect: "16:9",
    note: "Image 1 is the ruined hall plate — keep its exact root-torn floor hole with stairwell below, massive " +
      "gnarled roots, peeling rococo walls, closed double doors back wall, tall daylight windows right. Image 2 " +
      "is her face — keep exact eyes, nose, lips, blonde wavy hair. ",
    prompt:
      "Same ruined palace hall as Image 1, eye-level medium shot: the mother JUST CLIMBED UP out of the " +
      "root-torn floor hole — one knee on the hall floor at the hole rim hauling herself clear, other foot " +
      "still on the top stair inside the black opening, one hand gripping a massive root at the rim, body " +
      "half-risen twisted three-quarter, head turned back over her shoulder looking DOWN into the open hole, " +
      "face fully visible large and breathless, someone still below. She wears " +
      `${MOTHER_DRESS} dusted with dirtied hem from the climb, other hand flat on the floor steadying her rise. ` +
      "Below/behind her the OPEN black stairwell hole framed by " +
      "massive gnarled roots, faint light glowing up from underneath (gate not closed), closed dark double " +
      "doors on back wall, peeling gilt walls and cobwebs, cold daylight shafts from right windows through " +
      "dust. Exactly one person in hall, no other figures, no text.",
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
  const done = await pollToDone(sub.polling_url, `hell-still-${n}`, 6000);
  await downloadAll(done.result, p);
  console.log(`saved ${p}`);
}
console.log("done — REVIEW faces/wardrobe, then run video.");
