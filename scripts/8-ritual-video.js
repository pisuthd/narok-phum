// 8 — RITUAL video: witch-beat drafts (no upscale). Run AFTER reviewing script 7 stills.
// Beat 2 — Scenes 4–5 (~45s: portrait 6 + take 7 + 4over-new 6 + 4low-new 6 + 5face 5 + 5transport 8 + 5memory 7).
//   DONE: 2portrait, 2take. CUT: 2hands/2face/2flash/2dream/2back/6answer boards removed (files may linger on disk);
//   circle-hands + connect stills unreferenced. Scene 6 folded into 4low-new: the sigil flare IS the answer.
// Scene 4 — The Ritual (12s): 4over (i2v overhead, chalking) → 4low (v2v, camera descends as lantern takes center).
// Scene 4 VARIANTS, no face (t2v pair): 4over-new (overhead behind him, face never shown — safe for t2v) →
//   4low-new (v2v descent, still behind him, ends on the blazing ring = the connection). Run these INSTEAD of
//   4over/4low if the face-pinned line drifts.
// Scene 5 — Childhood trigger (20s): 5face (5s, focus dissolves) → 5transport (8s, 3-pin: face-last → bloom → kid)
//   → 5memory (7s, drift inside the memory).
// Run (from scripts/): node 8-ritual-video.js [2portrait|2take|4over|4low|4over-new|4low-new|5face|5transport|5memory|all]
// Out: outputs/adv-r2-<name>-<dur>s.mp4 (+ cache-url.txt each)
// Cost new: ~$0.36 + ~$0.36 + ~$0.30 + ~$0.48 + ~$0.42. Enhance keepers via 08 (draft_cache); upscale at end via 11.
import { readFileSync, existsSync, writeFileSync, statSync } from "node:fs";
import { submit, pollToDone, downloadAll, collectArtifacts, out } from "./flux/lib/bfl.js";

const portrait = out("adv-still-r-portrait-1k.png");
const wide = out("adv-still-r-circle-wide-1k.png");
const rface = out("adv-still-r-ritual-face-1k.png");
// Chained opener: actual last frame of the approved 5face draft (re-extract if 5face is re-rendered).
const faceLast = out("adv-r2-5face-lastframe.png");
const bloom = out("adv-still-r-bloom-1k.png");
const kid = out("adv-still-r-memory-kid-1k.png");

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
  const outName = `adv-r2-${name}-${b.duration}s.mp4`;
  const done = await pollToDone(sub.polling_url, `r2-${name}`, 6000);
  await downloadAll(done.result, out(outName));
  const { draftCaches } = collectArtifacts(done.result);
  if (draftCaches.length && /^https?:\/\//i.test(draftCaches[0])) writeFileSync(out(outName.replace(".mp4", "-cache-url.txt")), draftCaches[0]);
  console.log(`saved ${outName} (+cache-url) — review: node advanced/35-review-scorecard.js ..\\outputs\\${outName}`);
}

const BOARDS = {
  "2portrait": {
    pins: [portrait], duration: 6,
    prompt:
      "This image opens the clip: a baroque oil portrait of a blonde woman in a gilt frame on a dark palace wall, " +
      "candle sconce burning beside it. One continuous take in real-time speed, the camera pushing in slowly and " +
      "steadily toward her painted face. Beats in order: candle flame leans and flickers on the gold frame, dust drifts " +
      "through the light, the slash in the canvas and soot stains hold still — a painting, nothing in it moves. " +
      "Cold gloom with warm candle key. No real people, no text. No cuts.",
  },
  "2take": {
    pins: [], src: out("adv-p1-1stop-7s.mp4"), duration: 7,
    prompt:
      "Continue from the final frames: tight close-up, lantern raised high, his gaze up in the dark. One continuous " +
      "take in real-time speed, the camera locked. Beats in order: his gaze lowers from above and his arm brings the " +
      "lantern down, setting it below frame where its flame steadies into a low warm glow; his freed hand slips inside " +
      "his steward's coat and draws out a heavy grimoire, holding it up into the light, dust drifting through the beam. " +
      "Same capped man in early-1800s steward's dress, same grand hall, cold gloom with warm lantern key. Exactly one " +
      "person. No cuts, no text.",
  },
  "4over": {
    pins: [wide], duration: 6,
    prompt:
      "This image opens the clip, high overhead: he kneels at the edge of the large chalk-and-ash circle, lantern in " +
      "hand. One continuous take in real-time speed, the camera holding above with a barely-there drift. Beats in order: " +
      "his hand draws the sigil line onward, chalk dust puffing, the faint glow in the finished lines breathing; candle " +
      "flames lean around the ring. Same capped man in early-1800s steward's dress, same statue antechamber at night. Exactly one person. " +
      "No cuts within the shot, no text.",
  },
  "4low": {
    pins: [], src: out("adv-r2-4over-6s.mp4"), duration: 6,
    prompt:
      "Continue from the final frames overhead: the camera descends to a low cinematic floor angle while he keeps " +
      "working without pausing — the chalking never stops. One continuous take in real-time speed, his tracing hand " +
      "the through-line, the descent the camera move. Beats in order: his extended hand keeps drawing the arc onward, " +
      "chalk dust puffing, as the viewpoint sinks; his other hand lowers the lantern into the circle's center, flame " +
      "steadying; low framing finds him large and still bent over the waking sigil glow, hand moving to the last arc. " +
      "Same capped man in early-1800s steward's dress, same statue antechamber at night, cold gloom with warm pools. Exactly " +
      "one person. No cuts, no text.",
  },
  "4over-new": {
    pins: [], duration: 6,
    prompt:
      "High above and behind a capped man in early-1800s steward's dress, looking down past his back at the circle " +
      "spreading before him, in a baroque palace " +
      "statue antechamber at night: gray paneled walls, a gilt branch sconce, a white marble statue on its pedestal watching, " +
      "oval gilt chairs, tall sheer-curtained windows leaking cold moonlight, dark marble floor. A capped man in early-1800s " +
      "steward's dress — dark heavy wool coat with high collar, waistcoat, cravat, dark trousers — kneels at the edge of a " +
      "large circular sigil drawn in chalk and ash. Seen from behind: dark flat cap snug on the back of his head, coat collar " +
      "raised, heavy wool coat draping over his kneeling frame, face never visible; his right arm extends forward, hand tracing " +
      "the final arc, concentric geometry with a faint glow waking in the finished lines, no letters or runes, a ring of unlit " +
      "candles around the circle, an iron lantern in his left hand. Cold gloom with warm lantern pool. One continuous take in " +
      "real-time speed, the camera holding above with a barely-there drift. Exactly one person, face never shown, no text.",
  },
  "4low-new": {
    pins: [], src: out("adv-r2-4over-new-6s.mp4"), duration: 6,
    prompt:
      "Continue from the high overhead behind the kneeling man — this shot must end visibly different from how it opens: " +
      "it opens looking DOWN at his back and the dim circle, it ends LOW at floor level with the marble statue looming over " +
      "everything. One continuous take in real-time speed, the descent unmistakable in the first seconds. Beats in order: the " +
      "viewpoint sinks fast past his shoulder, favoring his tracing-arm side, while his right hand finishes the final arc and " +
      "lifts off the stone — the chalking COMPLETES; his left hand sets the lantern into the circle's center and the sigil lines " +
      "flare from faint glow to bright burning lines, warm light surging across the marble; low framing finds his back and cap " +
      "large and still against the blazing ring, statue looming beyond. Same statue antechamber at night. Exactly one person, " +
      "face never shown. No cuts, no text.",
  },
  "5face": {
    pins: [rface], duration: 5,
    prompt:
      "This image opens the clip: tight full-face close-up, warm flicker across his face, darkness behind. A hard cut " +
      "from the low ritual wide — new setup. One continuous take in real-time speed, the camera locked. Beats in order: " +
      "his stare sharpens on something unseen, breath catching, flicker leaning; then his focus dissolves — the childhood " +
      "memory taking him. Hold his face to the end. Same capped man in early-1800s steward's dress. Exactly one person. " +
      "No cuts within the shot, no text.",
  },
  "5transport": {
    pins: [faceLast, bloom, kid], duration: 8,
    prompt:
      "Three ordered waypoints of one continuous passage inward. Opens on his unfocused close-up. Beats in order: his " +
      "gaze dissolves as warm light blooms across his face, swallowing the frame to white-gold haze for a breath; out of " +
      "the glow the memory resolves — mother kneeling with the boy in golden daylight. Drift with him through the white, " +
      "never rushing the bloom. Dream softness after the crossing. Exactly one person becoming exactly two. No cuts within " +
      "the shot, no text.",
  },
  "5memory": {
    pins: [kid], duration: 7,
    prompt:
      "This image opens the clip: golden daylight memory, mother holding the boy, dust glowing. One continuous take in " +
      "real-time speed, the viewpoint drifting slowly across the memory. Beats in order: daylight breathes through the tall " +
      "windows, her hand rests steady on his shoulder, dust hangs glowing — warmth holds, nothing hurries here. Dream softness, " +
      "faces in profile. Exactly two people. No cuts, no text.",
  },
};

const arg = (process.argv[2] ?? "").toLowerCase();
const names = !arg ? ["2portrait"] : arg === "all" ? Object.keys(BOARDS) : [arg];
for (const n of names) if (!BOARDS[n]) throw new Error(`unknown '${process.argv[2]}' — pick: 2portrait | 2take | 4over | 4low | 4over-new | 4low-new | 5face | 5transport | 5memory | all`);
for (const n of names) {
  const b = BOARDS[n];
  if (b.src && !existsSync(b.src)) { console.log(`skip ${n}: missing ${b.src}`); continue; }
  if (b.src && statSync(b.src).size > 50 * 1024 * 1024) throw new Error(`${b.src} >50MiB — trim/compress first (v2v limit)`);
  if (b.pins.some((p) => !existsSync(p))) { console.log(`skip ${n}: missing stills — run node 7-ritual-stills.js first AND review them`); continue; }
  await board(n, b);
}
console.log("done — review each draft before running the next: node advanced/35-review-scorecard.js ..\\outputs\\adv-r2-*.mp4");
