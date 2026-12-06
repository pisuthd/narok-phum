// 08 — full-quality render of a keeper draft (05/06/07)
// mode draft_enhance replays draft_cache bundle; only resolution is choosable
// Run: node 08-video-draft-enhance.js [draft_cache_url_or_bin]
// Cheap: keep hd; use fhd only for final
import { readFileSync, existsSync } from "node:fs";
import { submit, pollToDone, downloadSample, out } from "./lib/bfl.js";

let draft_cache = process.argv[2];
if (!draft_cache) {
  const txt = out("05-draft-cache-url.txt");
  if (!existsSync(txt)) throw new Error("pass draft_cache URL/bin or run 05 first");
  draft_cache = readFileSync(txt, "utf8").trim();
}
const sub = await submit("/v1/flux-3-video", {
  mode: "draft_enhance",
  draft_cache, // base64 .bin preferred; http URL works within expiry window
  resolution: "hd", // keeper: switch to fhd here
});
const done = await pollToDone(sub.polling_url, "draft-enhance", 5000);
await downloadSample(done.result.sample, out("08-enhanced-hd.mp4"));
