// 10 — restyle test (same tool as 09, different prompt class)
// Keep short prompts: name change + what stays. Chain edits: use 09 output as input here.
// Run: node 10-video-edit-restyle.js [clip.mp4]
import { readFileSync, existsSync } from "node:fs";
import { submit, pollToDone, downloadSample, out } from "./lib/bfl.js";

const clip = process.argv[2] ?? out("09-edit-greenbg-5s.mp4");
const fallback = out("demo-5s-720p.mp4");
const src = existsSync(clip) ? clip : fallback;
if (!existsSync(src)) throw new Error(`missing ${src} — run 12 first`);

const sub = await submit("/v1/flux-tools/video-edit-v1", {
  video: readFileSync(src).toString("base64"),
  prompt:
    "Restyle as live-action night chase: deep blue night, huge low moon, headlight glow on faces, film grain. Keep walk and camera unchanged.",
});
const done = await pollToDone(sub.polling_url, "video-edit-restyle", 5000);
await downloadSample(done.result.sample, out("10-edit-night-5s.mp4"));
