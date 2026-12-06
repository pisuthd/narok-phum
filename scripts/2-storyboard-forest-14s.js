// UNUSED — SUPERSEDED by 4-scene1-video.js onwards (Beat 0 hook-first plan).
// Kept for reference only; do NOT run for the current film (forest 14s arc retired).
// 3 — forest storyboard for the FULL walk (i2v, checker-free by construction)
// Every pin is a generated forest still from script 2 (marble never existed in them).
// Single generation covers up to ~15s with 3-10 pins; sweet spot for 14s is 7-9
// stills (~1 per 1.5-2s). Fewer pins = smoother, more pins = tighter control.
// Run (from scripts/):
//   node 2-storyboard-forest-14s.js --poses [N=8]   # sampling table from outputs/frames (pose guide only)
//   node 2-storyboard-forest-14s.js <still1> ... <stillN> [duration=14] [draft=true] [prompt]
//   e.g. node 2-storyboard-forest-14s.js ..\outputs\adv-still-forest-edge-1k.png ..\outputs\adv-still-forest-path-1k.png ..\outputs\adv-still-forest-hold-1k.png 9 true forest-walk-9s
// Stills first: node 1-forest-stills.js all   (then keep only reviewed keepers)
// Out: outputs/adv-forest-story-{dur}s.mp4 (+ draft cache URL when paid)
// Cost: draft HD $0.06/s, full HD $0.15/s; enhance = full rate. Check: node flux/01-credits.js
import { readFileSync, existsSync, readdirSync, writeFileSync } from "node:fs";
import { join, dirname, basename } from "node:path";
import { fileURLToPath } from "node:url";
import { submit, pollToDone, downloadAll, collectArtifacts, out } from "./flux/lib/bfl.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const framesDir = join(root, "outputs", "frames");

// --- poses mode: evenly sample the 112 for POSE reference (gait phases, not pins —
// --- these files contain marble, never submit them as keyframes)
if (process.argv[2] === "--poses") {
  const N = Math.max(2, Math.min(10, Number(process.argv[3] ?? 8)));
  const files = readdirSync(framesDir).filter((f) => f.endsWith(".png")).sort();
  if (!files.length) throw new Error(`no frames in ${framesDir}`);
  console.log(`frames: ${files.length} @8fps (~${(files.length / 8).toFixed(1)}s). Suggested ${N} pose samples:`);
  for (let i = 0; i < N; i++) {
    const idx = Math.round((i * (files.length - 1)) / (N - 1));
    console.log(`  still ${i + 1}: ${files[idx]} (~${(idx / 8).toFixed(1)}s)`);
  }
  console.log("Use these as POSE guides — script 1 presets already trace them; describe stance in words if authoring new presets.");
  process.exit(0);
}

const PROMPTS = {
  "forest-walk":
    "These frames are ordered waypoints of one slow continuous pass-by through a dark horror forest at night, " +
    "camera locked static and wide, never moving. Pass through each in order at a natural unhurried pace: the pair " +
    "approaches the lens frontally, crosses past it in profile, walks away with backs to camera, turns at the far " +
    "end, and returns toward the lens, fog crawling and branches swaying the whole time. Same two people throughout — " +
    "same faces, same clothes, the woman barefoot, exactly two people, no one entering or leaving. Continuous real " +
    "time, no cuts, no camera motion, no on-screen text.",
  "forest-walk-9s":
    "These frames are ordered waypoints of one slow continuous 9-second pass-by through a dark horror forest at night, " +
    "camera locked static and wide, never moving. Pass through each in order: the pair approaches frontally, crosses " +
    "in profile, and walks away with backs to the lens, fog crawling and branches sweeping. Same two people throughout — " +
    "same faces, same clothes, the woman barefoot, exactly two people. Continuous real time, no cuts, no camera motion, no on-screen text.",
  // 3x5s split of the 14s arc — prompt must match ONLY the pins in its clip.
  // Clip A: edge, entry, path, glance. Clip B: glance, root, approach. Clip C: approach, clearing, hold.
  "forest-A":
    "These frames are ordered waypoints of one slow continuous 5-second shot, camera locked static and wide. " +
    "Pass through each in order: the pair approaches the lens frontally through fog, then crosses past it in left " +
    "profile, the woman leading, then recedes with backs to camera, the man glancing back over his shoulder. Same two " +
    "people — same faces, same clothes, the woman barefoot, exactly two people. Continuous real time, no cuts, no camera motion, no on-screen text.",
  "forest-B":
    "These frames are ordered waypoints of one slow continuous 5-second shot, camera locked static and wide. " +
    "Pass through each in order: the pair recedes small into the dark toward the far tree wall, then turns at the far " +
    "end and pivots back toward the lens, fog crawling between them and the black trunks. Same two people — same faces, " +
    "same clothes, the woman barefoot, exactly two people. Continuous real time, no cuts, no camera motion, no on-screen text.",
  "forest-C":
    "These frames are ordered waypoints of one slow continuous 5-second shot, camera locked static and wide. " +
    "Pass through each in order: the pair returns toward the lens frontally out of the dark, the man leading, then stops " +
    "and holds a stare into the camera as fog drifts past. Same two people — same faces, same clothes, the woman barefoot, " +
    "exactly two people. Continuous real time, no cuts, no camera motion, no on-screen text.",
};

// --- flexible args: still files (up to 10), then [duration] [draft] [prompt]
const rest = process.argv.slice(2);
const pinFiles = [];
while (rest.length && pinFiles.length < 10 && existsSync(rest[0]) && !/^(true|false)$/i.test(rest[0]) && !/^\d+$/.test(rest[0])) pinFiles.push(rest.shift());
if (pinFiles.length < 1) throw new Error("pass stills first — e.g. node 2-storyboard-forest-14s.js --poses");
if (pinFiles.length > 10) throw new Error("max 10 keyframes per request — split into 2 clips with a shared seam still");
let duration = 14;
if (rest.length && /^\d+$/.test(rest[0])) duration = Number(rest.shift());
let draft = true;
if (rest.length && /^(true|false)$/i.test(rest[0])) draft = rest.shift().toLowerCase() === "true";
const promptArg = rest.join(" ").trim();
if (pinFiles.length >= 3 && (!Number.isInteger(duration) || duration < 5)) throw new Error("storyboard (3+ pins) needs integer duration >= 5");
const prompt = (promptArg && (PROMPTS[promptArg] ?? promptArg)) || PROMPTS["forest-walk"];
const keyframes = pinFiles.map((p) => readFileSync(p).toString("base64"));

console.log(`pins=${pinFiles.length} duration=${duration}s draft=${draft}`);
console.log(`prompt: ${prompt.slice(0, 140)}...`);
const sub = await submit("/v1/flux-3-video", {
  mode: "i2v",
  prompt,
  keyframes, // pixel-exact pins; min 256x256 each
  duration,
  resolution: "hd",
  aspect_ratio: "16:9",
  generate_audio: false,
  draft,
});
const outName = `adv-forest-story-${duration}s.mp4`;
const done = await pollToDone(sub.polling_url, "forest-story", 6000);
await downloadAll(done.result, out(outName));
const { draftCaches } = collectArtifacts(done.result);
if (draftCaches.length && /^https?:\/\//i.test(draftCaches[0])) writeFileSync(out(outName.replace(".mp4", "-cache-url.txt")), draftCaches[0]);
console.log(`done ${outName} — review: node advanced/35-review-scorecard.js ..\\outputs\\${outName}`);
