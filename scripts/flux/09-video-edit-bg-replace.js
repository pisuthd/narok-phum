// 09 — Track-A fallback: generative background replace on real clip
// POST /v1/flux-tools/video-edit-v1 { video, prompt } — no mode/resolution fields (422 if sent)
// Output keeps source length, max 720p. Trim to 5s first to save per-second cost.
// CANNOT output alpha — for true alpha use 14+15 instead.
// Run: node 09-video-edit-bg-replace.js [clip.mp4] ["edit prompt"]
import { readFileSync, existsSync, statSync } from "node:fs";
import { submit, pollToDone, downloadSample, out } from "./lib/bfl.js";

const clip = process.argv[2] ?? out("demo-5s-720p.mp4");
const prompt =
  process.argv[3] ??
  "Replace checkered marble walls and floor with solid green screen #00FF00 studio backdrop, keep both people, clothes and walk exactly unchanged.";
if (!existsSync(clip)) throw new Error(`missing ${clip} — run node 12-local-inspect-trim.js first`);
if (statSync(clip).size > 50 * 1024 * 1024) throw new Error("clip >50MiB");

const sub = await submit("/v1/flux-tools/video-edit-v1", {
  video: readFileSync(clip).toString("base64"), // or http(s) URL
  prompt, // 1-4096 chars; describe CHANGE only
});
const done = await pollToDone(sub.polling_url, "video-edit-bg", 5000);
await downloadSample(done.result.sample, out("09-edit-greenbg-5s.mp4"));


// PS C:\projects\narok-phum\scripts> node 09-video-edit-bg-replace.js
// submit ok id=a1ed89e3-9f4e-45f4-b183-9853a7d2bd9a cost=? polling=https://api.isr.bfl.ai/v1/get_result?id=a1ed89e3-9f4e-45f4-b183-9853a7d2bd9a
//   video-edit-bg: Pending
//   video-edit-bg: Generating
//   video-edit-bg: Generating
//   video-edit-bg: Ready
// sample: https://delivery.isr.bfl.ai/durable/2026120415/1e5ba65f-7a52-4b13-ad3b-00f9b16b569d/ae/601375fca14b14/fca14b1472eb4aa2802006a2fed681f4/video.mp4?se=2026-12-04T16%3A03%3A21Z&sp=r&sv=2026-02-06&sr=b&rsct=video/mp4&sig=1jpi/beJNy/%2BebU99CjWK77EfBk4ogCo4KbfIQp1LXM%3D
// saved C:\projects\narok-phum\outputs\09-edit-greenbg-5s.mp4 (3.01 MB)