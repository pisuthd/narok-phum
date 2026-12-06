// 4 — SCENE 1 video: hook run drafts (no upscale).
// 0a = t2v NO PINS: low shoe-level chase from behind-side, camera pushing in (face never
// shown, so no face-lock and no pin-gap to drift into slow-mo).
// 0b = v2v FROM 0a: same run continues, camera pulls back + rises to reveal him from behind.
// 0c = 1 still (halt): opens low on lower half, tilts up to face (camera travels, body still).
// If run1/halt faces mismatch the stills, REGEN via script 3 first — never pin two different faces.
// Run (from scripts/): node 4-scene1-video.js [0a|0b|0c|all]
//   node 4-scene1-video.js 0a   # shoes chase t2v, no stills needed (~$0.30)
//   node 4-scene1-video.js 0b   # v2v pullback from 0a (~$0.30) — needs adv-s1-0a-5s.mp4
//   node 4-scene1-video.js 0c   # face-halt from halt still (~$0.30) — needs script 3 halt
//   node 4-scene1-video.js all  # everything in order
// Out: outputs/adv-s1-0a-5s.mp4 + adv-s1-0b-5s.mp4 + adv-s1-0c-5s.mp4 (+ cache-url.txt each)
// Cost: ~$0.30 each. Enhance keepers later via 08 (draft_cache); upscale at end via 11.
import { readFileSync, existsSync, writeFileSync, statSync } from "node:fs";
import { submit, pollToDone, downloadAll, collectArtifacts, out } from "./flux/lib/bfl.js";

const run1 = out("adv-still-s1-run1-1k.png");
const run2 = out("adv-still-s1-run2-1k.png");
const halt = out("adv-still-s1-halt-1k.png");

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
  const outName = `adv-s1-${name}-${b.duration}s.mp4`;
  const done = await pollToDone(sub.polling_url, `s1-${name}`, 6000);
  await downloadAll(done.result, out(outName));
  const { draftCaches } = collectArtifacts(done.result);
  if (draftCaches.length && /^https?:\/\//i.test(draftCaches[0])) writeFileSync(out(outName.replace(".mp4", "-cache-url.txt")), draftCaches[0]);
  console.log(`saved ${outName} (+cache-url) — review: node advanced/35-review-scorecard.js ..\\outputs\\${outName}`);
}

const BOARDS = {
  "0a": {
    pins: [], duration: 5,
    prompt:
      "One continuous take in real-time speed (1x playback). Low ground-level shot from behind and to the side " +
      "of a running man in early-1800s dress (dark heavy wool steward's coat, waistcoat, dark trousers, scuffed boots), " +
      "the frame filled with his boots pounding the black forest floor " +
      "and his lower legs driving, his back and a swinging lantern glowing warm ahead of the shoes. " +
      "The camera glides forward with him, pushing in toward his heels stride for stride. " +
      "Hard urgent run, approximately 3 to 4 footfalls per second, each strike kicking up dirt and leaves, " +
      "fog tearing past at ground level. Raw running impact, realistic body mechanics, " +
      "continuous forward action from the first frame to the last. Exactly one runner, face never visible. " +
      "Night horror forest, cold moonlight with warm lantern glow. No cuts, no text.",
  },
  "0b": {
    pins: [], src: out("adv-s1-0a-5s.mp4"), duration: 5,
    prompt:
      "Continue from the final frames: the runner keeps pounding forward at the same urgent pace, " +
      "lantern swinging, dirt kicking up behind his heels. Within the first two seconds the camera pulls back " +
      "and rises to reveal his full figure from behind — early-1800s dark wool steward's coat " +
      "with high collar, lantern held high — then holds that wide chase framing for the remaining seconds " +
      "as he runs on into the black forest between gnarled trees, fog drifting. " +
      "Same runner, same coat, same night forest, same forward momentum. " +
      "One continuous take, real-time motion, no cuts, no text.",
  },
  "0c": {
    pins: [halt], duration: 5,
    prompt:
      "This image opens the clip. The framing starts low on his lower half — swaying steward's coat, " +
      "lantern hand, fog curling past — then the camera tilts up over the first three seconds to his face, " +
      "settling on him listening intently, calm and alert, chest heaving from the run, breath visible in the cold, " +
      "lantern flame leaning and flickering beside his face. He stands otherwise still throughout. " +
      "Same man, same face, same early-1800s steward's coat throughout. Exactly one person. " +
      "One slow tilt up, then a held face beat — only breath, flame and fog move. No cuts, no text.",
  },
};

const arg = (process.argv[2] ?? "").toLowerCase();
const names = !arg ? ["0a"] : arg === "all" ? Object.keys(BOARDS) : [arg];
for (const n of names) if (!BOARDS[n]) throw new Error(`unknown '${process.argv[2]}' — pick: 0a | 0b | 0c | all`);
for (const n of names) {
  const b = BOARDS[n];
  if (b.src && !existsSync(b.src)) { console.log(`skip ${n}: missing ${b.src} — run 0a first`); continue; }
  if (b.src && statSync(b.src).size > 50 * 1024 * 1024) throw new Error(`${b.src} >50MiB — trim/compress first (v2v limit)`);
  if (b.pins.some((p) => !existsSync(p))) { console.log(`skip ${n}: missing stills — run node 3-scene1-stills.js halt first AND review it`); continue; }
  await board(n, b);
}
console.log("done — review each draft before running the next: node advanced/35-review-scorecard.js ..\\outputs\\adv-s1-*.mp4");
