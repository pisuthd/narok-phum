// 10 — HELL video: gate + transformation + descent + search drafts (no upscale).
// Act III — Hell (~31s: gate 6 + fracture 8 + fall 10 + search 7).
// 7gate (v2v from approved 4low-new): blazing ring surges, dark seam splits into a gate mouth. Locked.
// 7fracture (1-pin): blue chamber collapses — cracks crawl, mirrors split, blue dies to ember. Locked.
// 8fall (v2v from approved 7gate): floor bursts under him, plunge, lantern spins away, slam into burning hall.
//   He LOSES the lantern here — 9search finds it burning on the debris.
// 9search (1-pin): sprawled still → twitch, stir, eyes open, up to hands and knees. Slow push-in.
//   The mother reveal is NOT here — next clip (rise + lantern + see her), unwired until this lands.
// Run (from scripts/): node 10-hell-video.js [7gate|7fracture|8fall|9search|all]
// Out: outputs/adv-h3-<name>-<dur>s.mp4 (+ cache-url.txt each)
// Cost: ~$0.36 + ~$0.48 + ~$0.60 + ~$0.48. Enhance keepers via 08 (draft_cache); upscale at end via 11.
import { readFileSync, existsSync, writeFileSync, statSync } from "node:fs";
import { submit, pollToDone, downloadAll, collectArtifacts, out } from "./flux/lib/bfl.js";

const fracture = out("adv-still-h-hell-fracture-1k.png");
const wake = out("adv-still-h-hell-wake-1k.png");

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
  const outName = `adv-h3-${name}-${b.duration}s.mp4`;
  const done = await pollToDone(sub.polling_url, `h3-${name}`, 6000);
  await downloadAll(done.result, out(outName));
  const { draftCaches } = collectArtifacts(done.result);
  if (draftCaches.length && /^https?:\/\//i.test(draftCaches[0])) writeFileSync(out(outName.replace(".mp4", "-cache-url.txt")), draftCaches[0]);
  console.log(`saved ${outName} (+cache-url) — review: node advanced/35-review-scorecard.js ..\\outputs\\${outName}`);
}

const BOARDS = {
  "7gate": {
    pins: [], src: out("adv-r2-4low-new-6s.mp4"), duration: 6,
    prompt:
      "Continue from the final frames: behind him, the blazing orange ring, lantern at its center, marble statue looming. " +
      "One continuous take in real-time speed, the camera locked — the event carries the shot. Beats in order: the ring's " +
      "light surges white-hot; a black seam splits the floor inside the circle and yawns into a gate mouth, ember glow " +
      "breathing from below, dust and ash lifting off the stone; he holds his ground at its edge, coat stirring. Same statue " +
      "antechamber at night, cold gloom devoured by ember light. Exactly one person, face never shown. No cuts, no text.",
  },
  "7fracture": {
    pins: [fracture], duration: 8,
    prompt:
      "This image opens the clip: blue mirror chamber mid-collapse, chandeliers hanging above cracked marble. A hard cut " +
      "from the gate — new room. One continuous take in real-time speed, the camera pushing in slowly toward the crash zone. " +
      "Beats in order: black cracks race across the checkered marble as the room shudders; a crystal chandelier tears loose " +
      "and plummets, exploding across the floor in a spray of crystal and sparks — one hard impact jolt shakes the frame, then " +
      "holds; tall mirrors fracture in the shock, reflections splitting; blue drains from the panels to black as ember-orange " +
      "light surges through the wreckage, ash churning. The beautiful palace becomes nightmare. Heavy real crystal mass, real " +
      "shattering physics. No people. No cuts within the shot, no text.",
  },
  "8fall": {
    pins: [], src: out("adv-h3-7gate-6s.mp4"), duration: 10,
    prompt:
      "Continue from the final frames: gate mouth yawning in the floor, ember glow breathing up, him holding his ground at " +
      "its edge. One continuous take in real-time speed, the camera falling with him once he drops. Beats in order: the marble " +
      "beneath him bursts apart and he drops through fire-lit darkness, coat flying, his iron lantern torn from his grip spinning " +
      "away below him; he slams down hard onto the blackened marble of a burning grand hall, debris bouncing, fire glow all " +
      "around. Same capped man in early-1800s steward's dress, face never clearly seen in the fall. Exactly one person. No cuts, " +
      "no text.",
  },
  "9search": {
    pins: [wake], duration: 8,
    prompt:
      "This image opens the clip: he lies sprawled motionless face-down on blackened debris, lantern burning nearby, fire " +
      "glow all around. One continuous take in real-time speed, the camera pushing in slowly toward him. Beats in order: his " +
      "fingers twitch, his head turns, his eyes open; he pushes up to hands and knees, breathing hard, embers drifting past. " +
      "Stillness becomes motion — only he moves. Same capped man in early-1800s steward's dress, torn and soot-stained, cold " +
      "night devoured by firelight. Exactly one person. No cuts within the shot, no text.",
  },
};

const arg = (process.argv[2] ?? "").toLowerCase();
const names = !arg ? ["7gate"] : arg === "all" ? Object.keys(BOARDS) : [arg];
for (const n of names) if (!BOARDS[n]) throw new Error(`unknown '${process.argv[2]}' — pick: 7gate | 7fracture | 8fall | 9search | all`);
for (const n of names) {
  const b = BOARDS[n];
  if (b.src && !existsSync(b.src)) { console.log(`skip ${n}: missing ${b.src}`); continue; }
  if (b.src && statSync(b.src).size > 50 * 1024 * 1024) throw new Error(`${b.src} >50MiB — trim/compress first (v2v limit)`);
  if (b.pins.some((p) => !existsSync(p))) { console.log(`skip ${n}: missing stills — run node 9-hell-stills.js first AND review them`); continue; }
  await board(n, b);
}
console.log("done — review each draft before running the next: node advanced/35-review-scorecard.js ..\\outputs\\adv-h3-*.mp4");
