// 06 — image-to-video from AI still (e.g. output of 04)
// mode i2v, keyframes: single still = opening frame (up to 10 / timestamped pairs)
// Run: node 06-video-i2v-from-still.js [still.png]
import { readFileSync, existsSync } from "node:fs";
import { submit, pollToDone, downloadSample, out } from "./lib/bfl.js";

const still = process.argv[2] ?? out("04-cast-alley-1k.png");
if (!existsSync(still)) throw new Error(`missing ${still} — run 04 first or pass a still path`);
const sub = await submit("/v1/flux-3-video", {
  mode: "i2v",
  prompt: "push forward slowly, both walk toward camera, coats move subtly. Audio: rain, footsteps. No on-screen text.",
  keyframes: [readFileSync(still).toString("base64")],
  duration: 5,
  resolution: "hd",
  aspect_ratio: "16:9",
  generate_audio: false,
  draft: true,
});
const done = await pollToDone(sub.polling_url, "i2v-draft", 5000);
await downloadSample(done.result.sample, out("06-i2v-draft-5s.mp4"));
