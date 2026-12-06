// 02 — cheapest image generation. POST /v1/flux-3-image
// Defaults: resolution 768sq (smallest tier), aspect 1:1 — override for 16:9 plates.
// Run: node 02-image-t2i-cheap.js ["custom prompt"] [resolution=768sq] [aspect=1:1]
import { submit, pollToDone, downloadAll, out } from "./lib/bfl.js";

const prompt =
  process.argv[2] ??
  "two actors walking in abandoned checkered marble hall, cinematic still, soft haze, 35mm, no text";
const resolution = process.argv[3] ?? "768sq";
const aspect_ratio = process.argv[4] ?? "1:1";

const sub = await submit("/v1/flux-3-image", {
  prompt,
  resolution, // 768sq draft cheap; 1k for keeper plates (16:9 for video keyframes)
  aspect_ratio,
});
const done = await pollToDone(sub.polling_url, "t2i-cheap");
await downloadAll(done.result, out("02-t2i-768sq.png"));
console.log("prompt used:", done.result.prompt?.slice(0, 200));
