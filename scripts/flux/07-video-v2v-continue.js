// 07 — video continuation (v2v) from any clip
// Picks up from final frames of start_video — use for extending the walk
// Run: node 07-video-v2v-continue.js [clip.mp4] [prompt] [audio=false] [draft=true] [outName]
// NOTE: v2v duration 5-15 only
import { readFileSync, existsSync, statSync } from "node:fs";
import { join, dirname, basename, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { submit, pollToDone, downloadSample, out } from "./lib/bfl.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
function resolveInput(arg, fallback) {
  if (!arg) return fallback;
  for (const c of [arg, resolve(process.cwd(), arg), join(root, arg), join(root, "outputs", basename(arg))]) {
    if (existsSync(c)) return c;
  }
  return arg;
}
const clip = resolveInput(process.argv[2], out("demo-5s-720p.mp4"));
const prompt = process.argv[3] ?? "they keep walking as checkered walls dissolve into desert canyon dusk, same pace, camera follows. No on-screen text.";
const audio = (process.argv[4] ?? "false").toLowerCase() === "true";
const draft = (process.argv[5] ?? "true").toLowerCase() === "true";
const outName = process.argv[6] ?? "07-v2v-draft-5s.mp4";
if (!existsSync(clip)) throw new Error(`missing ${clip}`);
if (statSync(clip).size > 50 * 1024 * 1024) throw new Error("clip >50MiB — trim/compress first");
const sub = await submit("/v1/flux-3-video", {
  mode: "v2v",
  prompt,
  start_video: readFileSync(clip).toString("base64"),
  duration: 5,
  resolution: "hd",
  aspect_ratio: "16:9",
  generate_audio: audio,
  draft,
});
const done = await pollToDone(sub.polling_url, "v2v", 5000);
await downloadSample(done.result.sample, out(outName));
