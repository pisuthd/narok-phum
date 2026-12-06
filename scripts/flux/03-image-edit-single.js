// 03 — single-image edit. POST /v1/flux-3-image + images[]
// Cheap: resolution match_input keeps source size (no upscale charge)
// Run: node 03-image-edit-single.js [input.jpg]
// Default input: outputs/thumb.jpg (extract via 13 first)
import { readFileSync, existsSync } from "node:fs";
import { submit, pollToDone, downloadSample, out } from "./lib/bfl.js";

const inputPath = process.argv[2] ?? out("thumb.jpg");
if (!existsSync(inputPath)) throw new Error(`missing ${inputPath} — run node 13-local-extract-keyframes.js first`);
const b64 = readFileSync(inputPath).toString("base64");
// data-uri also accepted; raw base64 is fine per docs (URL or base64)
const sub = await submit("/v1/flux-3-image", {
  prompt:
    "In this image, change the checkered marble walls to dark concrete, keep both people, clothes, poses exactly unchanged. No text.",
  images: [b64],
  resolution: "match_input",
});
const done = await pollToDone(sub.polling_url, "image-edit");
await downloadSample(done.result.sample, out("03-edit-concrete.png"));
