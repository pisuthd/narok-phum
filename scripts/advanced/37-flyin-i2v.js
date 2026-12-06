// 37 — fly-in dive (single-pin i2v): top-down aerial -> continuous dive into car interior
// Skill: flux-3-keyframes-continuation (one-keyframe row: image OPENS pixel-exact, prompt what MOVES).
// Why single-pin, not 33's 2-pin: 2-pin demands a still camera + related ends; a top-down-to-interior
// fly-through is one continuous camera move, so only the opening is pinned and the dive is described.
// Run: node 37-flyin-i2v.js <aerial.png> [duration=8] [draft=true]
import { readFileSync, existsSync, writeFileSync } from "node:fs";
import { submit, pollToDone, downloadAll, collectArtifacts, out } from "../flux/lib/bfl.js";

const aerial = process.argv[2];
let duration = 8;
if (process.argv[3] && /^\d+$/.test(process.argv[3])) duration = Number(process.argv[3]);
let draft = true;
if (process.argv[4] !== undefined) draft = String(process.argv[4]).toLowerCase() === "true";
if (!aerial || !existsSync(aerial)) throw new Error("pass <aerial.png> — 16:9 top-down still, e.g. outputs/adv-topdown-city-1k.png");
if (!Number.isInteger(duration) || duration < 5 || duration > 15) throw new Error("duration must be integer 5-15 (8 recommended)");

const prompt =
  "This aerial image opens the clip. One continuous dive, no cuts: the dark sedan is DRIVING forward " +
  "along the main road with the flow of traffic, other cars moving around it, and the camera plunges from directly " +
  "overhead tracking the moving sedan, the European main avenue rushing up, through the windshield " +
  "with a brief glass flare and wiper blur as a natural wipe, and settles inside on the couple — capped man " +
  "in beige bomber jacket driving, blonde woman in dark green dress beside him turning toward him, both faces " +
  "clearly visible and consistent. Same moving sedan, same avenue traffic, same dusk light throughout. " +
  "Continuous real time, wheels rolling and background streaming past the whole time, no parked cars, " +
  "no transitions, no on-screen text.";

console.log(`aerial=${aerial} duration=${duration} draft=${draft}`);
const sub = await submit("/v1/flux-3-video", {
  mode: "i2v",
  prompt,
  keyframes: [readFileSync(aerial).toString("base64")], // opening pinned pixel-exact; ending free
  duration,
  resolution: "hd",
  aspect_ratio: "16:9",
  generate_audio: false, // bed via 34 on the keeper
  draft,
});
const done = await pollToDone(sub.polling_url, "flyin-dive", 6000);
const outName = `adv-flyin-${duration}s.mp4`;
await downloadAll(done.result, out(outName));
const { draftCaches } = collectArtifacts(done.result);
if (draftCaches.length && /^https?:\/\//i.test(draftCaches[0])) writeFileSync(out(outName.replace(".mp4", "-cache-url.txt")), draftCaches[0]);
console.log(`done ${outName} — roof penetration is the risk point; if it morphs, fall back to 31 aerial + hard cut to drive-car still`);
