// 11 — upscale keeper to 1080p after edit (Precise = faithful, Creative = detail-enhance)
// Priced per output megapixel-second; run ONLY on keepers, first 20s max.
// Endpoint: POST /v1/flux-tools/video-upscale-v1 — check docs if 422, pins change fast.
// Run: node 11-video-upscale.js [clip.mp4]
import { readFileSync, existsSync } from "node:fs";
import { submit, pollToDone, downloadSample, out } from "./lib/bfl.js";

const clip = process.argv[2] ?? out("09-edit-greenbg-5s.mp4");
if (!existsSync(clip)) throw new Error(`missing ${clip}`);
const sub = await submit("/v1/flux-tools/video-upscale-v1", {
  video: readFileSync(clip).toString("base64"),
  creativity: 0, // 0 precise, 1 creative
  target: "1080p",
});
const done = await pollToDone(sub.polling_url, "upscale", 8000);
await downloadSample(done.result.sample, out("11-upscaled-1080p.mp4"));
