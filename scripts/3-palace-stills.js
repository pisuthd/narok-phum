// 3 — PALACE ARRIVAL stills (P2). Run first, REVIEW, then script 4.
// backs (refs: lead + friend, from behind — coats/lantern lock, zero face risk).
// entry2 (refs: v1 enter-close + friend — inherits exact door framing and lead, adds friend).
// doors-decayed / entry-decayed (image-edits of the above — decay locked in stills, never in video).
// doors-closed is reused from v1, never regenerated (copied to adv-still-p2-doors-closed-1k.png).
// Run (from scripts/): node 3-palace-stills.js [backs|entry2|doors-decayed|entry-decayed|all]
// Out: outputs/adv-still-p2-{backs,entry2,doors-decayed,entry-decayed}-1k.png (~$0.05 each, first run only)
// Gate: CHECK coats/lantern/count on backs; CHECK friend added cleanly on entry2;
//   CHECK decay only touches the room on the decayed pair. Then run: node 4-palace-video.js enter.
import { readFileSync, existsSync } from "node:fs";
import { submit, pollToDone, downloadAll, out } from "./flux/lib/bfl.js";

const lead = out("man-crop-2-256.png");
const friend = out("friend-face.png");
const v1enter = out("v1/adv-still-p-enter-close-1k.png");
const doorsClosed = out("adv-still-p2-doors-closed-1k.png");
const entry2 = out("adv-still-p2-entry2-1k.png");
const entryDecayed = out("adv-still-p2-entry-decayed-1k.png");
const doorsDecayed2 = out("adv-still-p2-doors-decayed2-1k.png");
const backsNight = out("adv-still-p2-backs-1k.png");
const crackB = out("adv-still-p2-crack-b-1k.png");
for (const [n, p] of [["lead", lead], ["friend", friend], ["v1enter", v1enter]])
  if (!existsSync(p)) throw new Error(`missing ${p} (${n}) — restore from outputs/`);

// Shared locks: same strings go in every preset below AND in script 6's prompts.
const LEAD_WARD = "dark homespun wool coat with high collar, waistcoat, cravat, dark trousers, scuffed boots, worn dark cap pulled low";
const FRIEND_WARD = "patched linen shirt, worn leather vest, dark trousers, worn shoes, bareheaded with dark tousled hair, never a cap";
const PALACE = "baroque palace facade of pale stone with gilt window frames, tall dark unlit windows, steep slate roof, bare winter trees at the flanks";
const NIGHT = "night, cold moonlight key left, ground fog, dead calm air";

const STILLS = {
  "backs": {
    refs: [lead, friend],
    note: "Image 1 is the male lead — keep his exact coat and build, face never visible. " +
      "Image 2 is his friend — keep his exact coat and build, face never visible. ",
    prompt:
      `He wears ${LEAD_WARD}; his friend wears ${FRIEND_WARD}. ` +
      "The two men from behind stopped before a CLOSED broken iron gate — sagging off its hinges, " +
      "rust-eaten bars, a snapped chain hanging loose, dead vines choking the posts — the lead's iron " +
      "lantern burning in his left hand between them, its warm glow on their backs; beyond the gate looms " +
      "the palace mass — grey streaked stone, rows of dark unlit windows, dead ivy sheeting one wing, " +
      "a collapsed roof section at the far end, every window black, night. " +
      "Photorealistic cinematic still, eye-level medium-wide two-shot, cold moonlight key with warm lantern fill. " +
      "Pair centered on the drive, closed broken gate midground framing them, readable ruined palace beyond, " +
      "exactly two men, faces never visible, no text.",
  },
  "fronts": {
    refs: [lead, friend],
    note: "Image 1 is the male lead on the right — keep his exact face, coat, cap and build. " +
      "Image 2 is his friend on the left — keep his exact face, coat and build, bareheaded, never a cap. ",
    prompt:
      `He wears ${LEAD_WARD}; his friend wears ${FRIEND_WARD}. ` +
      "The two men walking slowly toward the camera through thick rolling ground mist, framed by tall open wrought-iron gates behind them, dead vines on the posts. " +
      "The lead on the right holds his iron lantern low in his right hand, its flame still burning faintly against the morning light. " +
      "Lead: weathered, serious, eyes fixed ahead. Friend on the left half a pace behind, curious and apprehensive, glancing sideways. " +
      "Behind them a dark overgrown dirt road fading into pale morning fog, cold early-morning hour — dim grey-blue daylight, overcast sky brightening low in the east, sun not yet risen, mist glowing soft, wet ground, no night blackness. " +
      "Photorealistic cinematic still, eye-level medium-wide waist-up two-shot walking toward lens, subjects occupying the center third with full gate posts visible at both frame edges, soft cold morning key with faint warm lantern fill on faces, eerie gothic atmosphere. " +
      "Exactly two men, faces fully visible, no text.",
  },
  "entry2": {
    refs: [v1enter, friend],
    note: "Image 1 is the doorway framing with the lead stepping through — keep its exact doors, camera and lead. " +
      "Image 2 is his friend — keep his exact face. ",
    prompt:
      "Same tight doorway framing as Image 1: the lead stepping through toward the camera, lantern raised. " +
      "One change: his friend steps through beside him, half a pace behind, looking around the hall. " +
      "Photorealistic cinematic still, cold gloom with warm lantern key. " +
      "Locked static medium shot, exactly two men, no text.",
  },
  "doors-decayed": {
    refs: [doorsClosed], aspect: "1:1",
    note: "Image 1 is the doorway — keep its exact framing, doors and camera. ",
    prompt:
      "Same doorway, now decayed and forbidden: paint peeling in long curls, cobwebs strung thick, " +
      "dust hanging in cold dead light, rot creeping on the frame, blackness beyond. " +
      "No people, no text.",
  },
  "doors-wide": {
    refs: [doorsClosed, entryDecayed], aspect: "16:9",
    note: "Image 1 is the closed doorway close-up — keep its exact doors, filling the frame. " +
      "Image 2 is the decay reference — match its exact rot tone, dust, dead light and grade. ",
    prompt:
      "Tight close-up, the closed double doors filling the entire 16:9 frame edge to edge, " +
      "decayed exactly like Image 2: same peeling tone, same cobweb density, same dust, " +
      "same cold dead light, black seams shut with no light beyond. " +
      "Doors from Image 1, decay from Image 2. No people, no text.",
  },
  "doors-decayed2": {    refs: [doorsClosed, entryDecayed], aspect: "1:1",
    note: "Image 1 is the doorway — keep its exact framing, doors and camera. " +
      "Image 2 is the decay reference — match its exact rot tone, dust, dead light and grade. ",
    prompt:
      "Same doorway as Image 1, decayed exactly like Image 2: same peeling tone, same cobweb density, " +
      "same dust, same cold dead light, blackness beyond. Framing from Image 1, decay from Image 2. " +
      "No people, no text.",
  },
  "entry-decayed": {
    refs: [entry2],
    note: "Image 1 is the entry composition — keep both men, faces, lantern, clothes and framing exactly unchanged. ",
    prompt:
      "Same composition; only the hall around them decays: dust-sheeted furniture shapes, a dead chandelier " +
      "hanging crooked, cobwebs tearing in the draft, marble dulled by years of dust, cold dead light. " +
      "People, lantern and faces exactly unchanged. No text.",
  },
  "crack-a": {
    refs: [], aspect: "16:9",
    prompt:
      "Straight-on medium-wide of a rococo palace wall in a dead hall, decay grade: peeling paint in long " +
      "curls, thick cobwebs, dust hanging in cold dead light with a faint warm breath from one side. " +
      "A closed dark doorway stands on the left of frame; beside it on the right a narrow breach has split " +
      "the paneling, its raw edges framed by demonic carved stone — snarling faces and clawed forms " +
      "gripping the gap — pure blackness filling the breach, cold air breathing out of the dark. " +
      "Wall, door and breach all visible in one straight-on framing. Photorealistic cinematic still. " +
      "No people, no steps, no staircase, no text.",
  },
  "crack-b": {
    refs: [], aspect: "16:9",
    prompt:
      "Slightly elevated three-quarter view in a dead rococo palace hall, decay grade: peeling paint in " +
      "long curls, thick cobwebs, dust hanging in cold dead light with a faint warm breath from one side. " +
      "CENTERED below the lens: the floor torn open where massive black tree roots burst through wall and " +
      "floorboards, the root mass knotted into a hint of demonic suggestion — one gnarl like a snarling " +
      "brow, tendrils curling like horns and claws around the hole — and through the tangle a worn stone " +
      "staircase falling away BENEATH the camera, every step visibly lower, dropping into blackness. " +
      "A closed dark doorway stands in the wall behind. High camera looking down: the descent is the only " +
      "direction the steps can go. Photorealistic cinematic still. No people, no text.",
  },
  "crack-c": {
    refs: [], aspect: "16:9",
    prompt:
      "Straight-on medium-wide of a rococo palace wall in a dead hall, decay grade: peeling paint in long " +
      "curls, thick cobwebs, dust hanging in cold dead light with a faint warm breath from one side. " +
      "A closed dark doorway stands on the left of frame; dominating the right, the floor has caved in — " +
      "a rough rubble ramp of broken marble and plaster sloping DOWN into blackness, chunks settled lower " +
      "and lower until the dark takes them. " +
      "Wall, door and collapse all visible in one straight-on framing. Photorealistic cinematic still. " +
      "No people, no text.",
  },
  "descent-in": {
    refs: [crackB, lead, friend], aspect: "16:9",
    note: "Image 1 is the root-knotted breach — keep its exact framing and decay. " +
      "Image 2 is the male lead — keep his exact coat, cap and build, face never visible. " +
      "Image 3 is his friend — keep his exact patched linen and build, bareheaded, face never visible. ",
    prompt:
      "Same breach framing as Image 1: the two men from behind mid-stride walking slowly and naturally " +
      "into the dark rift, the lead's lantern raised, the friend half a step behind. Backs to camera. " +
      "Photorealistic cinematic still. Exactly two men entering, no text.",
  },
  "threshold": {
    refs: [doorsDecayed2, lead, friend], aspect: "16:9",
    note: "Image 1 is the decayed doorway — keep its exact doors, decay tone and camera family. " +
      "Image 2 is the male lead — keep his exact face, coat and build. " +
      "Image 3 is his friend — keep his exact face, coat and build. ",
    prompt:
      `He wears ${LEAD_WARD}; his friend wears ${FRIEND_WARD} — same clothes as the references, no substitutions. ` +
      "Same decayed doorway as Image 1, medium-wide, doors swinging open TOWARD the camera: " +
      "the two men stepping through the doorway FACING the lens, the lead in front with his iron " +
      "lantern raised in his left hand, warm light on both their hesitant fearful faces, the friend " +
      "half a pace behind glancing sideways into the dark hall. Black decayed hall around the door. " +
      "Photorealistic cinematic still, warm lantern key on faces against cold black decay. " +
      "Exactly two men entering toward camera, no text.",
  },
};

const args = process.argv.slice(2);
const names = !args.length || args[0] === "all" ? Object.keys(STILLS) : args;
for (const n of names) if (!STILLS[n]) throw new Error(`unknown '${n}' — pick: ${Object.keys(STILLS).join(" | ")}`);

for (const n of names) {
  const p = out(`adv-still-p2-${n}-1k.png`);
  if (existsSync(p)) { console.log(`reuse ${p}`); continue; }
  const s = STILLS[n];
  const refs = s.refs;
  for (const r of refs) if (!existsSync(r)) throw new Error(`missing ${r} — generate it first`);
  const note = s.note ?? "";
  console.log(`still=${n} refs=${refs.length}`);
  const sub = await submit("/v1/flux-3-image", {
    prompt: note + s.prompt,
    ...(refs.length ? { images: refs.map((r) => readFileSync(r).toString("base64")) } : {}),
    resolution: "1k",
    aspect_ratio: s.aspect ?? "16:9",
  });
  const done = await pollToDone(sub.polling_url, `p2-still-${n}`, 6000);
  await downloadAll(done.result, p);
  console.log(`saved ${p}`);
}
console.log("done — REVIEW palette match + coats/lantern/count, then run: node 4-palace-video.js");
