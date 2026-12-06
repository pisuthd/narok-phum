// 36 — opening stills via multi-ref JSON (advanced 04)
// Skills: json-structured-prompting (author in JSON, flatten to prose) +
//   multi-reference-editing (explicit image roles) + cinematic-inserts (payoff still usable as i2v keyframe).
// Run:
//   node 36-opening-multiref-json.js drive-car
//   node 36-opening-multiref-json.js paris-cafe
//   node 36-opening-multiref-json.js thailand-resort
//   node 36-opening-multiref-json.js marble-hall
//   node 36-opening-multiref-json.js white-void
//   node 36-opening-multiref-json.js night-market
//   node 36-opening-multiref-json.js palace-gown   (solo woman, no man ref)
//   node 36-opening-multiref-json.js my-brief.json
import { readFileSync, existsSync } from "node:fs";
import { submit, pollToDone, downloadAll, out } from "../flux/lib/bfl.js";

// Image roles (per multi-reference-editing best practice: declare what each ref provides)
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
  // JSON -> flowing prose (skill rule: flatten for execution, never send raw JSON)
  const subs = (b.subjects ?? []).map((s) =>
    `${s.description}, ${s.position}, ${s.action}`).join("; ");
  const likeness = b.solo === "woman"
    ? "Maintain exact likeness of the woman from the references, same hair, no text."
    : "Maintain exact likeness of both people from the references, same clothes, no text.";
  return (`${b.scene.setting}, ${b.scene.time ?? ""}, ${b.scene.mood ?? ""}. ${subs}. ` +
    `${b.style.medium ?? "photorealistic"}, ${b.style.technique ?? ""}. ` +
    `${b.technical.lighting ?? ""}, ${b.technical.composition ?? ""}, ${b.technical.camera ?? ""}. ` +
    likeness)
    .replace(/\s+/g, " ").replace(/,\s*,/g, ",").trim();
}

const PRESETS = {
  // 1 — car before the fall. Best HOOK: motion + faces readable through windshield.
  // Rule: left-hand drive — woman drives (left seat) in EVERY driving still.
  "drive-car": {
    scene: { setting: "old sedan interior at night, rain on windshield, city neon bleeding through", time: "night", mood: "tense, quiet before disaster" },
    subjects: [
      { id: "woman", description: "Image 2 is the blonde woman in dark green velvet dress, keep exact face and wavy hair", position: "driver seat left, hands on wheel", action: "driving, staring ahead, jaw tight" },
      { id: "man", description: "Image 1 is the capped man in beige bomber jacket, keep exact face", position: "passenger seat right, turned toward her", action: "mid-argument, hand raised" },
    ],
    style: { medium: "photorealistic cinematic still", technique: "anamorphic interior, shallow depth" },
    technical: { camera: "dashcam-wide two-shot, both faces visible", lighting: "neon key from street right, dashboard glow fill", composition: "medium two-shot, windshield frames city blur" },
  },
  // 2 — Paris cafe argument. Best STORY: relationship stakes before the accident.
  "paris-cafe": {
    scene: { setting: "Parisian sidewalk cafe, wicker chairs, marble table, Haussmann blur behind", time: "golden dusk", mood: "romantic cracking into argument" },
    subjects: [
      { id: "man", description: "Image 1 is the capped man in beige bomber jacket, keep exact face", position: "seated left, leaning in", action: "pleading, coffee cup frozen mid-gesture" },
      { id: "woman", description: "Image 2 is the blonde woman in dark green velvet dress, keep exact face", position: "seated right, arms crossed", action: "turned away, hurt and angry" },
    ],
    style: { medium: "photorealistic cinematic still", technique: "35mm romance-drama" },
    technical: { camera: "eye-level two-shot across the table", lighting: "warm dusk key left, cool street fill", composition: "table foreground, both faces sharp" },
  },
  // 3 — Thailand resort. Best SPECTACLE/CONTRAST: bliss frame hell will invert.
  "thailand-resort": {
    scene: { setting: "Thai beach resort infinity pool merging with Andaman sea, limestone karsts far", time: "late afternoon", mood: "blissful, suspended" },
    subjects: [
      { id: "man", description: "Image 1 is the capped man in beige bomber jacket worn open over swim shirt, keep exact face", position: "pool edge left", action: "laughing, splashing water" },
      { id: "woman", description: "Image 2 is the blonde woman in dark green sundress version of her velvet dress, keep exact face", position: "pool edge right, close to him", action: "laughing back, hand on his arm" },
    ],
    style: { medium: "photorealistic cinematic still", technique: "travel-romance Editorial" },
    technical: { camera: "slightly low wide two-shot", lighting: "golden sun key right, sea bounce fill", composition: "horizon high, couple centered" },
  },
  // 4 — marble hall (ties to source clip). Best CONTINUITY: same checkered hall as demo-clip.
  "marble-hall": {
    scene: { setting: "grand checkered marble hall, black-white tiles, tall windows", time: "cold daylight", mood: "ordinary moment before the worlds open" },
    subjects: [
      { id: "man", description: "Image 1 is the capped man in beige bomber jacket, keep exact face", position: "center-left, mid-stride", action: "walking forward, glancing right" },
      { id: "woman", description: "Image 2 is the blonde woman in dark green velvet dress, keep exact face", position: "center-right beside him", action: "walking forward, looking ahead" },
    ],
    style: { medium: "photorealistic cinematic still", technique: "locked-off wide" },
    technical: { camera: "symmetrical wide, full bodies visible", lighting: "soft window key left, even hall fill", composition: "centered pair, floor pattern leading" },
  },
  // 5 — white void after the crash. Best BRIDGE: clean plate for 33-i2v heaven/hell pins.
  "white-void": {
    scene: { setting: "endless white hospital-void, soft fog, faint marble grid underfoot", time: "timeless", mood: "liminal, between worlds" },
    subjects: [
      { id: "man", description: "Image 1 is the capped man in beige bomber jacket, keep exact face", position: "center-left", action: "sitting up, dazed, reaching out" },
      { id: "woman", description: "Image 2 is the blonde woman in dark green velvet dress, keep exact face", position: "center-right", action: "lying then lifting toward him" },
    ],
    style: { medium: "photorealistic cinematic still", technique: "high-key minimal" },
    technical: { camera: "low wide two-shot", lighting: "soft top light, fog bounce", composition: "small figures in vast white, centered" },
  },
  // 6 — Bangkok night market chase. Extra HOOK option: local energy, motion, color.
  "night-market": {
    scene: { setting: "Bangkok night market, food stalls, neon signs, hanging bulbs, wet asphalt", time: "night", mood: "alive, hurried" },
    subjects: [
      { id: "man", description: "Image 1 is the capped man in beige bomber jacket, keep exact face", position: "foreground left", action: "pulling her through the crowd, looking back" },
      { id: "woman", description: "Image 2 is the blonde woman in dark green velvet dress, keep exact face", position: "foreground right", action: "running with him, laughing-scared" },
    ],
    style: { medium: "photorealistic cinematic still", technique: "handheld urgency, motion blur on background only" },
    technical: { camera: "tracking two-shot at chest height", lighting: "mixed neon key, tungsten practicals", composition: "pair sharp center, crowd streaked" },
  },
  // 7 — street-front ladder rung: faces ride through the windshield (bridge top-down -> interior).
  // Rule: left-hand drive — woman drives (left seat), same as drive-car.
  "street-front": {
    scene: { setting: "wide European main avenue at dusk, sedan approaching camera in front three-quarter view, headlights on, traffic behind", time: "dusk", mood: "cinematic approach" },
    subjects: [
      { id: "woman", description: "Image 2 is the blonde woman in dark green velvet dress, keep exact face and wavy hair, visible through windshield", position: "driver seat left inside car", action: "driving toward camera, eyes on road" },
      { id: "man", description: "Image 1 is the capped man in beige bomber jacket, keep exact face, visible through windshield", position: "passenger seat right inside car", action: "looking forward, turned slightly toward driver" },
    ],
    style: { medium: "photorealistic cinematic still", technique: "35mm, slight glass reflection on windshield" },
    technical: { camera: "eye-level front three-quarter, full car plus faces readable", lighting: "headlight glow plus dusk key right", composition: "sedan centered, faces sharp through glass" },
  },
  // 8 — windshield-close ladder rung: faces large through glass (final hop before interior).
  // Rule: left-hand drive — woman drives (left side of windshield), same as drive-car.
  "windshield-close": {
    scene: { setting: "over-the-hood close-up, windshield fills the frame, rain droplets on glass, neon bokeh behind", time: "dusk", mood: "intimate, tense" },
    subjects: [
      { id: "woman", description: "Image 2 is the blonde woman in dark green velvet dress, keep exact face and wavy hair, large through glass", position: "left half of windshield, driver side", action: "driving, focused ahead" },
      { id: "man", description: "Image 1 is the capped man in beige bomber jacket, keep exact face, large through glass", position: "right half of windshield", action: "turned toward driver, mid-speech" },
    ],
    style: { medium: "photorealistic cinematic still", technique: "shallow focus on faces, glass texture visible" },
    technical: { camera: "straight-on close-up", lighting: "dashboard glow under faces, neon rim", composition: "two faces fill frame side by side" },
  },
  // 9 — side-tracking ladder rung: alternate mid hop, faces through side glass.
  // Rule: left-hand drive — woman drives, same as drive-car.
  "side-tracking": {
    scene: { setting: "European boulevard facades streaking past, sedan mid-frame in profile", time: "dusk", mood: "motion, escape" },
    subjects: [
      { id: "woman", description: "Image 2 is the blonde woman in dark green velvet dress, keep exact face and wavy hair, seen through driver window", position: "front side of car, driving", action: "driving, eyes forward" },
      { id: "man", description: "Image 1 is the capped man in beige bomber jacket, keep exact face, seen through passenger window", position: "rear side of car", action: "looking forward, hair moving" },
    ],
    style: { medium: "photorealistic cinematic still", technique: "panning sharpness on car, background streaked" },
    technical: { camera: "side profile tracking at window height", lighting: "streetlight streaks, warm interior glow", composition: "car sharp center, city blurred" },
  },
  // 10 — palace gown: solo woman reveal for the pullback opening (B).
  // Rule: solo — man excluded from refs so he cannot leak into frame.
  "palace-gown": {
    solo: "woman",
    scene: { setting: "Neuen Kammer palace hall corner at dusk, tall windows, gilt-framed portrait on the paneled wall", time: "dusk", mood: "expectant hush before being called" },
    subjects: [
      { id: "woman", description: "Image 1 is the blonde woman, keep exact face and wavy hair, wearing a dark green velvet Rococo gown with panniered silhouette and brocade", position: "full length right of frame beside the portrait, hand near the frame", action: "gaze lifted toward camera-left as if hearing her name called" },
    ],
    style: { medium: "photorealistic cinematic still", technique: "Baroque portrait lighting" },
    technical: { camera: "eye-level medium-full shot", lighting: "warm window key left, candle glow fill", composition: "woman and portrait paired right, hall breathing left" },
  },
  // 11 — parlour back: pre-reveal two-shot, her face hidden by angle, his hidden by role.
  // Rule: solo refs (her only) — footman is back-only described, never a ref, never a face.
  // Room is anchored to a true splat keyframe so the hall cannot drift.
  "parlour-back": {
    solo: "woman",
    roomRef: "splat-keys/key-251.png",
    scene: { setting: "candlelit palace hall corner at dusk, portrait wall, tall windows", time: "dusk", mood: "hushed formality before an address" },
    subjects: [
      { id: "woman", description: "Image 1 is the blonde woman in dark green velvet Rococo gown, seen from behind and side, keep exact hair and gown — exactly one woman, no duplicates", position: "center, back three-quarter to camera", action: "standing still, head slightly bowed" },
      { id: "footman", description: "a clearly visible liveried footman with powdered wig, face never visible, seen from behind her shoulder, holding a sealed letter upright with the wax seal facing outward", position: "two paces behind her right shoulder", action: "bowing slightly, presenting the letter" },
    ],
    style: { medium: "photorealistic cinematic still", technique: "Baroque interior lighting" },
    technical: { camera: "eye-level medium two-shot from behind her", lighting: "warm candle key left, window fill", composition: "her back anchors center, footman clearly visible right" },
  },
  // 12 — cleaning close: top-45-down head+shoulders for the turn-in (shot 4 pin).
  // Rule: solo refs, gaze down at work — face locked but averted until the turn.
  "gown-clean-close": {
    solo: "woman",
    roomRef: "splat-keys/key-251.png",
    scene: { setting: "candlelit palace hall, paneled wall close, gilt trim", time: "dusk", mood: "quiet work before being addressed" },
    subjects: [
      { id: "woman", description: "Image 1 is the blonde woman in dark green velvet Rococo gown, seen from a top-down 45 degree angle, head and shoulders only, keep exact face and wavy hair", position: "center, head bowed to her task", action: "wiping the paneled wall with a cloth, gaze down" },
    ],
    style: { medium: "photorealistic cinematic still", technique: "intimate close framing" },
    technical: { camera: "top-down 45 degree angle, head and shoulders, no full body", lighting: "warm candle key side, soft shadow", composition: "face upper center, wall texture around" },
  },
  // 13 — door handover: shot-4 staging traced from shot 3's real end frame.
  // Room + footman come from shot3-end.png (same coat, same hat, same hall); her face refs lock her.
  "door-handover": {
    solo: "woman",
    roomRef: "shot3-end.png",
    scene: { setting: "same palace hall and open double doors, dusk window light", time: "dusk", mood: "an errand completed" },
    subjects: [
      { id: "footman", description: "the same liveried footman with cap as the reference frame, seen from behind, stopped before the open doors", position: "center, back to camera", action: "half-turned back toward her, extending the sealed letter behind him" },
      { id: "woman", description: "Image 1 is the blonde woman in dark green velvet Rococo gown, keep exact hair and gown, face hidden by angle", position: "right foreground, back three-quarter", action: "stepping in to receive the letter, head bowed" },
    ],
    style: { medium: "photorealistic cinematic still", technique: "natural interior light" },
    technical: { camera: "eye-level medium wide", lighting: "dusk window key left, soft interior fill", composition: "footman center by doors, woman entering right foreground" },
  },
  // 14 — threshold handover: the doorway is the boundary. His hall behind him,
  // HER room (gown still) around her. She never leaves her room, so no teleport.
  "threshold-handover": {
    solo: "woman",
    roomRef: "adv-opening-palace-gown-1k.png",
    manRef: "man-back-ref.png",
    scene: { setting: "open doorway threshold: behind him the checkered palace hall, around her a portrait-wall chamber with tall windows at dusk", time: "dusk", mood: "a message crossing from his world into hers" },
    subjects: [
      { id: "footman", description: "the footman from the uniform reference, dark livery coat and cap, seen from behind on the hall side of the threshold", position: "left foreground, back to camera", action: "leaning through the doorway, extending the sealed letter across the threshold" },
      { id: "woman", description: "Image 1 is the blonde woman in dark green velvet Rococo gown, keep exact hair and gown, face hidden by angle", position: "right, inside her chamber beyond the threshold", action: "reaching to receive the letter, head bowed" },
    ],
    style: { medium: "photorealistic cinematic still", technique: "doorway-framed two-shot" },
    technical: { camera: "eye-level, threshold line splitting the frame", lighting: "cool hall light behind him, warm chamber candlelight on her", composition: "him left in hall dark, her right in warm chamber light" },
  },
  // 15/16/17 — palace cleaner: the same woman at work on the key-349 wall, three acts.
  // Rule: solo refs, camera-unaware — back or profile, eyes on the work, never facing camera.
  // Room anchored to splat-keys/key-349.png (paneled wall, gilt sconce, statue, oval chairs).
  "cleaner-scrub": {
    solo: "woman",
    roomRef: "splat-keys/key-349.png",
    scene: { setting: "palace antechamber wall, pale paneling, gilt sconce, marble statue, oval gilt chairs", time: "daylight through tall windows", mood: "quiet morning work" },
    subjects: [
      { id: "woman", description: "Image 1 is the blonde woman, keep exact face and wavy hair tied back, plain grey work dress with apron, exactly one woman, face never toward camera", position: "kneeling left of frame beside a wooden bucket, back three-quarter to camera", action: "scrubbing the low wall panel with a cloth, gaze on her work" },
    ],
    style: { medium: "photorealistic cinematic still", technique: "natural window light" },
    technical: { camera: "eye-level medium shot from behind her", lighting: "soft window key left, gentle fill", composition: "her back anchors left, wall panel and sconce right" },
  },
  "cleaner-reach": {
    solo: "woman",
    roomRef: "splat-keys/key-349.png",
    scene: { setting: "same palace antechamber wall, gilt sconce above, oval chairs below", time: "daylight through tall windows", mood: "quiet morning work" },
    subjects: [
      { id: "woman", description: "Image 1 is the blonde woman, keep exact face and wavy hair tied back, plain grey work dress with apron, exactly one woman, face never toward camera", position: "standing right of frame in side profile", action: "on tiptoe reaching up to wipe the gilt sconce with a cloth, eyes on her work" },
    ],
    style: { medium: "photorealistic cinematic still", technique: "natural window light" },
    technical: { camera: "eye-level medium shot, her profile against the paneling", lighting: "soft window key, gentle fill", composition: "raised arm leads up to the sconce, chairs below" },
  },
  "cleaner-wring": {    solo: "woman",
    roomRef: "splat-keys/key-349.png",
    scene: { setting: "same palace antechamber wall, oval gilt chairs, wooden bucket on the parquet", time: "daylight through tall windows", mood: "quiet morning work" },
    subjects: [
      { id: "woman", description: "Image 1 is the blonde woman, keep exact face and wavy hair tied back, plain grey work dress with apron, exactly one woman, face never toward camera", position: "center, seen from the side and slightly behind, bent over the bucket", action: "wringing the cloth with both hands over the bucket, gaze down" },
    ],
    style: { medium: "photorealistic cinematic still", technique: "natural window light" },
    technical: { camera: "eye-level medium shot from behind-side", lighting: "soft window key, gentle fill", composition: "bucket low center, her bent back above it, wall behind" },
  },
  // S1-calm (Option B intro): mother + son peaceful before disaster.
  // Rule: dual refs (Image 1 = son/man, Image 2 = mother/woman) + room key-700.
  "s1-calm": {
    roomRef: "splat-keys/key-700.png",
    scene: { setting: "Neuen Kammer palace blue-panel mirror chamber, tall windows, gilt consoles and chandeliers, checkered marble floor", time: "morning", mood: "peaceful and warm before disaster" },
    subjects: [
      { id: "woman", description: "Image 2 is the blonde woman, keep exact face and wavy hair, wearing a dark wool peasant dress with shawl", position: "seated left at a wooden table", action: "hand resting on her son's arm, calm and warm" },
      { id: "son", description: "Image 1 is her grown son, keep exact face, wearing a homespun linen shirt with vest", position: "seated right beside her", action: "turned toward her, listening, at ease" },
    ],
    style: { medium: "photorealistic cinematic still", technique: "natural interior light" },
    technical: { camera: "eye-level medium two-shot", lighting: "soft morning window key left, gentle fill", composition: "pair centered left, mirror chamber breathing right" },
  },
  // S1A-approach: V1 open — pair walks toward lens, camera tracks back into S1C.
  // Rule: dual refs + room key-201 (same hall as close); servants already at sides so none pop in.
  "s1a-approach": {
    roomRef: "splat-keys/key-201.png",
    scene: { setting: "grand palace hall seen from the side, tall windows left, chandeliers above, checkered marble floor stretching ahead", time: "morning", mood: "calm authority, household at work" },
    subjects: [
      { id: "woman", description: "Image 2 is the blonde woman, keep exact face and wavy hair pinned up, wearing a dark green velvet Rococo gown with panniered silhouette and brocade, head of the palace", position: "center-left, mid-stride walking toward camera", action: "walking forward gracefully, hand lightly on her son's arm" },
      { id: "son", description: "Image 1 is her grown son, keep exact face, wearing a dark steward coat with vest", position: "center-right beside her, mid-stride", action: "walking forward with her, attentive" },
      { id: "servants", description: "two liveried servants with powdered wigs, faces never visible, backs to camera, soft at the frame sides", position: "left and right edges, bent over oval chairs", action: "arranging chairs mid-task as the pair passes" },
    ],
    style: { medium: "photorealistic cinematic still", technique: "Baroque interior light" },
    technical: { camera: "eye-level frontal medium-wide, pair centered approaching", lighting: "soft morning window key left, chandelier fill", composition: "pair sharp center walking to lens, servants soft at both edges" },
  },
  // S1A-maids: V1 open refire — same walk, female maids, exactly two, both ends.
  "s1a-maids": {
    roomRef: "splat-keys/key-201.png",
    scene: { setting: "grand palace hall seen from the side, tall windows left, chandeliers above, checkered marble floor stretching ahead", time: "morning", mood: "calm authority, household at work" },
    subjects: [
      { id: "woman", description: "Image 2 is the blonde woman, keep exact face and wavy hair pinned up, wearing a dark green velvet Rococo gown with panniered silhouette and brocade, head of the palace", position: "center-left, mid-stride walking toward camera", action: "walking forward gracefully, hand lightly on her son's arm" },
      { id: "son", description: "Image 1 is her grown son, keep exact face, wearing a dark steward coat with vest", position: "center-right beside her, mid-stride", action: "walking forward with her, attentive" },
      { id: "maids", description: "exactly two female maids in dark dresses with white aprons and caps, faces never visible, backs to camera, soft at the frame sides", position: "left and right edges, bent over oval chairs", action: "arranging chairs mid-task as the pair passes" },
    ],
    style: { medium: "photorealistic cinematic still", technique: "Baroque interior light" },
    technical: { camera: "eye-level frontal medium-wide, pair centered approaching", lighting: "soft morning window key left, chandelier fill", composition: "pair sharp center walking to lens, exactly two maids soft at both edges" },
  },
  // S1C-maids: V1 close refire — same instruction beat, exactly two female maids.
  "s1c-maids": {
    roomRef: "splat-keys/key-201.png",
    scene: { setting: "grand palace hall seen from the side, tall windows left, chandeliers above, checkered marble floor", time: "morning", mood: "commanding calm, household at work" },
    subjects: [
      { id: "woman", description: "Image 2 is the blonde woman, keep exact face and wavy hair pinned up, wearing a dark green velvet Rococo gown with panniered silhouette and brocade, head of the palace", position: "center, standing", action: "one hand raised mid-instruction, gaze toward the maids" },
      { id: "son", description: "Image 1 is her grown son, keep exact face, wearing a dark steward coat with vest", position: "beside her right, slightly behind", action: "standing attentive, hands clasped" },
      { id: "maids", description: "exactly two female maids in dark dresses with white aprons and caps, faces never visible, backs and sides to camera, soft foreground", position: "foreground left, bent over oval chairs", action: "arranging chairs mid-task" },
    ],
    style: { medium: "photorealistic cinematic still", technique: "Baroque interior light" },
    technical: { camera: "eye-level medium-wide", lighting: "soft morning window key left, chandelier fill", composition: "mother and son sharp center-right, exactly two maids soft foreground left" },
  },
  // S1C-instruct: mother as head of the palace giving orders, servants at work.
  // Rule: dual refs + room key-201; servants = one described group, backs to camera, soft.
  "s1c-instruct": {
    roomRef: "splat-keys/key-201.png",
    scene: { setting: "grand palace hall seen from the side, tall windows left, chandeliers above, checkered marble floor", time: "morning", mood: "commanding calm, household at work" },
    subjects: [
      { id: "woman", description: "Image 2 is the blonde woman, keep exact face and wavy hair pinned up, wearing a dark green velvet Rococo gown with panniered silhouette and brocade, head of the palace", position: "center, standing", action: "one hand raised mid-instruction, gaze toward the servants" },
      { id: "son", description: "Image 1 is her grown son, keep exact face, wearing a dark steward coat with vest", position: "beside her right, slightly behind", action: "standing attentive, hands clasped" },
      { id: "servants", description: "three liveried servants with powdered wigs, faces never visible, backs and sides to camera, soft background", position: "foreground and left, bent over oval chairs and a table", action: "arranging chairs mid-task" },
    ],
    style: { medium: "photorealistic cinematic still", technique: "Baroque interior light" },
    technical: { camera: "eye-level medium-wide", lighting: "soft morning window key left, chandelier fill", composition: "mother and son sharp center-right, servants soft foreground left" },
  },
  // S3A-hiding400: same beat as s3a-hiding, relocated to the window-wall room.
  // Rule: solo woman refs + room key-400 (statue, chairs, table) — a different room.
  "s3a-hiding400": {
    solo: "woman",
    roomRef: "splat-keys/key-400.png",
    scene: { setting: "palace window wall with marble statue, oval chairs and a side table beneath tall windows", time: "daylight dimming as clouds cover the sun", mood: "fear, hiding in another room" },
    subjects: [
      { id: "woman", description: "Image 1 is the blonde woman in dark wool peasant dress with shawl, keep exact face and wavy hair, exactly one woman, face half-averted", position: "crouched behind the side table beneath the windows", action: "knees drawn up, hand over mouth, listening to boots approach" },
    ],
    style: { medium: "photorealistic cinematic still", technique: "natural window light" },
    technical: { camera: "eye-level medium shot from behind-side", lighting: "dimming window key, soft shadow", composition: "her figure low behind the table, statue and chairs around" },
  },
  // S3A-hiding (Option B intro): mother alone cowering as boots approach.
  // Rule: solo woman refs + room key-349, face half-averted until the warrant turn.
  "s3a-hiding": {
    solo: "woman",
    roomRef: "splat-keys/key-349.png",
    scene: { setting: "palace antechamber wall, pale paneling, gilt sconce, marble statue, oval gilt chairs", time: "daylight dimming as clouds cover the sun", mood: "fear, hiding" },
    subjects: [
      { id: "woman", description: "Image 1 is the blonde woman in dark wool peasant dress with shawl, keep exact face and wavy hair, exactly one woman, face half-averted", position: "crouched against the paneled wall beside the marble statue", action: "knees drawn up, dropped cloth beside her, listening to boots approach" },
    ],
    style: { medium: "photorealistic cinematic still", technique: "natural window light" },
    technical: { camera: "eye-level medium shot from behind-side", lighting: "dimming window key left, sconce unlit", composition: "her figure low left, wall panel and sconce right" },
  },
  // 18 — cleaner deliver: footman enters from HER front-right (doorway side), she looks up.
  // Room = the scrub still itself (same wall, bucket, pose); uniform locked by man-back-ref.
  "cleaner-deliver": {
    solo: "woman",
    roomRef: "adv-opening-cleaner-scrub-1k.png",
    manRef: "man-back-ref.png",
    scene: { setting: "same palace antechamber wall and bucket as the scrub still, doorway to the hall at frame right", time: "daylight through tall windows", mood: "work interrupted by an errand" },
    subjects: [
      { id: "footman", description: "the footman from the uniform reference, dark livery coat and cap, three-quarter back to camera, face never visible", position: "right of frame, standing before her", action: "leaning slightly forward, extending the sealed letter down toward her" },
      { id: "woman", description: "Image 1 is the blonde woman, keep exact face and wavy hair tied back, plain grey work dress with apron, exactly one woman", position: "kneeling left by the bucket, turned from the wall toward him", action: "looking up toward the letter, cloth still in one hand" },
    ],
    style: { medium: "photorealistic cinematic still", technique: "natural window light" },
    technical: { camera: "eye-level medium two-shot", lighting: "soft window key, gentle fill", composition: "her kneeling figure left, his standing figure right, letter bridging center" },
  },
  // FOREST SET (checker-free by construction — these stills never contained marble).
  // Rule: dual refs, exactly two people, moonlight key left in every preset.
  "forest-edge": {
    scene: { setting: "dark horror forest edge at night, gnarled black trees, ground fog, faint moonlight through the canopy, exactly two people", time: "night", mood: "dread, entering the dark" },
    subjects: [
      { id: "man", description: "Image 1 is the capped man in beige bomber jacket, keep exact face", position: "center-left, mid-stride", action: "walking forward into the trees, glancing right" },
      { id: "woman", description: "Image 2 is the blonde woman in dark green velvet dress, keep exact face and wavy hair", position: "center-right beside him", action: "walking forward, looking ahead" },
    ],
    style: { medium: "photorealistic cinematic still", technique: "natural moonlight, fog diffusion" },
    technical: { camera: "eye-level medium-wide, full bodies visible", lighting: "cold moonlight key left, faint canopy glow fill", composition: "pair centered, black trunks framing both sides" },
  },
  "forest-path": {
    scene: { setting: "narrow horror forest path at night, twisted trunks both sides, waist-high fog, faint lightning glow in the clouds, exactly two people", time: "night", mood: "dread deepening, no way back" },
    subjects: [
      { id: "man", description: "Image 1 is the capped man in beige bomber jacket, keep exact face", position: "center-left, mid-stride", action: "walking forward steadily, coat moving" },
      { id: "woman", description: "Image 2 is the blonde woman in dark green velvet dress, keep exact face and wavy hair", position: "center-right beside him", action: "walking forward, dress brushing the fog" },
    ],
    style: { medium: "photorealistic cinematic still", technique: "natural moonlight, fog diffusion" },
    technical: { camera: "eye-level medium two-shot, slightly closer", lighting: "cold moonlight key left, lightning-glow rim", composition: "pair centered on the path, trunks closing both sides" },
  },
  "forest-close": {
    scene: { setting: "horror forest clearing at night, single moon shaft falling through black canopy, fog pooled on wet earth, exactly two people", time: "night", mood: "exposed, the dark watching" },
    subjects: [
      { id: "man", description: "Image 1 is the capped man in beige bomber jacket, keep exact face", position: "left, chest-height", action: "stopped, turning toward her" },
      { id: "woman", description: "Image 2 is the blonde woman in dark green velvet dress, keep exact face and wavy hair, readable through the dark", position: "right beside him", action: "facing forward, tense" },
    ],
    style: { medium: "photorealistic cinematic still", technique: "chiaroscuro moonlight" },
    technical: { camera: "eye-level chest-height two-shot", lighting: "moon shaft key from above-left, deep shadow fill", composition: "faces sharp center, black forest pressing in" },
  },
};

const arg = process.argv[2] ?? "drive-car";
let brief;
if (PRESETS[arg]) brief = PRESETS[arg];
else if (existsSync(arg)) brief = JSON.parse(readFileSync(arg, "utf8"));
else throw new Error(`unknown preset '${arg}' — pick ${Object.keys(PRESETS).join(" | ")} or pass a JSON file`);

// prompt-doctor lite: opening still = one action, two subjects max, explicit likeness
if ((brief.subjects ?? []).length > 3) throw new Error("REVISE: max 2-3 subjects per still — split the opening");
// solo mode: woman alone — man excluded so he cannot leak into frame
const isSolo = brief.solo === "woman";
const ACTIVE_REFS = isSolo ? [woman, ...(existsSync(womanFace) ? [womanFace] : [])] : REFS;
const ROLE_NOTE = isSolo
  ? "Image 1 is the blonde woman — keep her exact face and wavy hair. " +
    (ACTIVE_REFS.length > 1 ? "Image 2 is a close-up of her face — keep her exact eyes, nose, lips. " : "") +
    "She is the only clear face in frame — any other figure stays faceless, soft and background. "
  : `Image 1 is the man, Image 2 is the woman. ${FACE_NOTE}`;
// room anchor: a true splat keyframe as an extra ref so the hall cannot drift
const SUBMIT_REFS = [...ACTIVE_REFS];
let roomNote = "";
if (brief.roomRef) {
  const rp = out(brief.roomRef);
  if (!existsSync(rp)) throw new Error(`missing roomRef ${rp}`);
  SUBMIT_REFS.push(rp);
  roomNote = `Image ${SUBMIT_REFS.length} is the palace chamber itself — keep its exact paneling, tall windows, portrait wall and dusk candlelight as the setting. `;
}
let manNote = "";
if (brief.manRef) {
  const mp = out(brief.manRef);
  if (!existsSync(mp)) throw new Error(`missing manRef ${mp}`);
  SUBMIT_REFS.push(mp);
  manNote = `Image ${SUBMIT_REFS.length} is the footman — keep his exact dark livery coat, cap, white stockings and back view, sealed letter in his hand. `;
}
const prompt = ROLE_NOTE + roomNote + manNote + flatten(brief);
console.log(`preset=${PRESETS[arg] ? arg : "custom-json"} refs=${SUBMIT_REFS.length}${isSolo ? " (solo woman)" : ""}${brief.roomRef ? " +room" : ""}`);
console.log("prompt:", prompt.slice(0, 300) + "...");

const sub = await submit("/v1/flux-3-image", {
  prompt, // 1-4096 chars; flattened prose, no negative prompts
  images: SUBMIT_REFS.map((p) => readFileSync(p).toString("base64")),
  resolution: "1k", // usable plate for 33-i2v; use 768sq equivalent if endpoint offers draft
  aspect_ratio: "16:9",
});
const done = await pollToDone(sub.polling_url, `opening-${PRESETS[arg] ? arg : "custom"}`, 6000);
await downloadAll(done.result, out(`adv-opening-${PRESETS[arg] ? arg : "custom"}-1k.png`));
console.log("done — review faces/costumes, then use as 33-i2v open pin or 32-v2v alt start");
