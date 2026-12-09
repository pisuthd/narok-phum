// 6 — PALACE video: Beat 1 drafts (no upscale). Run AFTER reviewing script 5 stills.
// Beat 1 — The palace (0:12–0:30, 18s target; drafts total ~20s, trimmed in 28 assembly).
// 1est (1-pin): cold empty facade, slow drift — the place before the man.
// 1door (2-pin): doors-closed-door crop -> enter-close, slow push-in on top.
//   Opens on the tight closed doors, ends on him stepping through face-big toward lens.
// 1hall (2-pin chained): 1door last-frame -> hall-advance, glide with him down the hall.
//   Chains from the APPROVED 1door ending — review 1door first, re-extract lastframe if re-rendered.
// Run (from scripts/): node 6-palace-video.js [1est|1door|1hall|all]
//   node 6-palace-video.js 1est   # facade drift (~$0.30) — no stills review needed beyond itself
//   node 6-palace-video.js 1door  # doorway entrance (~$0.42) — needs doors-closed-door crop + enter-close (reviewed)
//   node 6-palace-video.js 1hall  # hall advance (~$0.48) — needs approved 1door mp4 (lastframe) + hall-advance
//   node 6-palace-video.js 1stop  # halt + look up (~$0.42) — v2v from approved 1hall mp4
//   node 6-palace-video.js all    # everything in order
// Out: outputs/adv-p1-1est-5s.mp4 + adv-p1-1door-7s.mp4 + adv-p1-1hall-8s.mp4 (+ cache-url.txt each)
// Cost: ~$0.30 + ~$0.42 + ~$0.48. Enhance keepers later via 08 (draft_cache); upscale at end via 11.
import { readFileSync, existsSync, writeFileSync, statSync } from "node:fs";
import { submit, pollToDone, downloadAll, collectArtifacts, out } from "./flux/lib/bfl.js";

const key201 = out("splat-keys/key-201.png");
const ext = out("adv-still-p-palace-ext-1k.png");
// Tight door framing: doors-closed-door is a lossless pixel crop of doors-closed
// (same viewpoint, doors region only — NOT a comp). Re-cut with python if the box
// needs shifting. enter-close already carries the same tight framing + him face-big,
// so 1door pins [crop -> enter-close] with no viewpoint jump.
// NOTE: adv-still-p-enter-door-1k.png is legacy (old 1door close pin) — unused now.
const doorsClosedCrop = out("adv-still-p-doors-closed-door-1k.png");
const enterClose = out("adv-still-p-enter-close-1k.png");
const advance = out("adv-still-p-hall-advance-1k.png");
// Chained opener: actual last frame of the approved 1door draft (extract with ffmpeg,
// NOT the enter still — the draft drifted, so chain from the real ending).
// Re-extract if 1door is re-rendered: ffmpeg -sseof -0.2 -i adv-p1-1door-7s.mp4 -vframes 1 adv-p1-1door-lastframe.png
const doorLast = out("adv-p1-1door-lastframe.png");

async function board(name, b) {
  const kind = b.src ? "v2v" : b.pins.length === 0 ? "t2v" : "i2v";
  console.log(`board ${name}: mode=${kind} pins=${b.pins.length} duration=${b.duration}s draft=true`);
  const sub = await submit("/v1/flux-3-video", {
    mode: kind,
    prompt: b.prompt,
    ...(kind === "i2v" ? { keyframes: b.pins.map((p) => readFileSync(p).toString("base64")) } : {}),
    ...(kind === "v2v" ? { start_video: readFileSync(b.src).toString("base64") } : {}),
    duration: b.duration,
    resolution: "hd",
    aspect_ratio: "16:9",
    generate_audio: false,
    draft: true,
  });
  const outName = `adv-p1-${name}-${b.duration}s.mp4`;
  const done = await pollToDone(sub.polling_url, `p1-${name}`, 6000);
  await downloadAll(done.result, out(outName));
  const { draftCaches } = collectArtifacts(done.result);
  if (draftCaches.length && /^https?:\/\//i.test(draftCaches[0])) writeFileSync(out(outName.replace(".mp4", "-cache-url.txt")), draftCaches[0]);
  console.log(`saved ${outName} (+cache-url) — review: node advanced/35-review-scorecard.js ..\\outputs\\${outName}`);
}

const BOARDS = {
  "1est": {
    pins: [ext], duration: 5,
    prompt:
      "This image opens the clip. One continuous take in real-time speed. The viewpoint glides steadily and laterally " +
      "along the palace facade, moonlit stone and gilt frames sliding past with foreground branches crossing the frame. " +
      "Beats in order: clouds scud across the moon so its light breathes across the stone, ground mist curls " +
      "through the forecourt, bare branches sway at the frame edge, a single warm window glows among dark ones. " +
      "Cold empty night, no people. Continuous motion in every second — glide, clouds, mist, branches. No cuts, no text.",
  },
  "1door": {
    pins: [doorsClosedCrop, enterClose], duration: 7,
    prompt:
      "Opening and closing frames are pinned: the same tight baroque doorway, same viewpoint. " +
      "One continuous take in real-time speed. The view holds briefly on the closed white-and-gold double doors, " +
      "then the camera glides forward with him at his walk pace, holding framing as he advances. " +
      "Beats in order: the closed doors part from the far side and swing inward toward the lens, opened by him from beyond; warm lantern light spills " +
      "through the widening gap across the checkered marble; the same capped man in early-1800s steward's dress " +
      "steps through toward the lens with lantern raised, half-body, full face square to the camera, warm pool " +
      "spreading around him, dust drifting in the beam. Same doors, same chandelier above, same cold gloom with " +
      "warm lantern key throughout. Exactly one person entering — no one else. No cuts, no text.",
  },
  "1hall": {
    pins: [doorLast, advance], duration: 8,
    prompt:
      "This image opens the clip: he is mid-floor advancing toward the lens with lantern raised, open doors behind him. " +
      "One continuous take in real-time speed, the camera gliding with him at his walk pace, holding framing as he advances. " +
      "Beats in order: he keeps walking mid-floor at an unhurried pace, lantern held high, its warm beam cutting " +
      "the gloom, dust drifting through the light, dead chandeliers passing overhead, marble gleaming underfoot. " +
      "Same capped man in early-1800s steward's dress, same hall, lantern the only warm source. Exactly one person. " +
      "No cuts, no text.",
  },
  "1stop": {
    pins: [], src: out("adv-p1-1hall-8s.mp4"), duration: 7,
    prompt:
      "Continue from the final frames: he keeps his unhurried mid-floor pace for the first steps, lantern held high, " +
      "the camera gliding with him — then eases to a stop and stands still, calm and alert. Beats in order: his stride " +
      "decays into stillness; he raises his gaze upward into the dark above, lantern flame leaning beside his face, " +
      "breath visible in the cold, dust drifting through the beam. The camera's glide eases to a hold with him and " +
      "settles on his upward gaze. Same capped man in early-1800s steward's dress, same hall, lantern the only warm " +
      "source. Exactly one person. One continuous take, real-time motion, no cuts, no text.",
  },
};

const arg = (process.argv[2] ?? "").toLowerCase();
const names = !arg ? ["1est"] : arg === "all" ? Object.keys(BOARDS) : [arg];
for (const n of names) if (!BOARDS[n]) throw new Error(`unknown '${process.argv[2]}' — pick: 1est | 1door | 1hall | all`);
for (const n of names) {
  const b = BOARDS[n];
  if (b.src && !existsSync(b.src)) { console.log(`skip ${n}: missing ${b.src}`); continue; }
  if (b.src && statSync(b.src).size > 50 * 1024 * 1024) throw new Error(`${b.src} >50MiB — trim/compress first (v2v limit)`);
  if (b.pins.some((p) => !existsSync(p))) { console.log(`skip ${n}: missing stills — run node 5-palace-stills.js first AND review them`); continue; }
  await board(n, b);
}
console.log("done — review each draft before running the next: node advanced/35-review-scorecard.js ..\\outputs\\adv-p1-*.mp4");
