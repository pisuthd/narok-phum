// 04 — character consistency via multi-reference (up to 10 images)
// Uses crops from 13-local-extract-keyframes.js to re-create cast in new AI background
// Run: node 04-image-multi-ref-characters.js
import { readFileSync, existsSync } from "node:fs";
import { submit, pollToDone, downloadSample, out } from "./lib/bfl.js";

const man = out("man-crop.png");
const woman = out("woman-crop.png");
const womanFace = out("woman-face.png");
for (const p of [man, woman]) if (!existsSync(p)) throw new Error(`missing ${p} — run 13 first`);
const refs = [man, woman];
if (existsSync(womanFace)) refs.push(womanFace);

const sub = await submit("/v1/flux-3-image", {
  prompt:
    "Image 1 is the capped man in beige bomber jacket, Image 2 is the blonde woman in dark green velvet dress, full body. " +
    (refs.length > 2 ? "Image 3 is a close-up of her face — keep her exact eyes, nose, lips, blonde wavy hair. " : "") +
    "Place both walking together in a neon rainy alley at night, full body, keep faces and clothes identity. No text.",
  images: refs.map((p) => readFileSync(p).toString("base64")),
  resolution: "1k", // 768sq for draft, 1k for usable plate for video i2v
  aspect_ratio: "16:9",
});
const done = await pollToDone(sub.polling_url, "multiref");
await downloadSample(done.result.sample, out("04-cast-alley-1k.png"));
