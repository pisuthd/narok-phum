// 05 — cheapest video: t2v 5s hd draft, no audio
// Drafts always render hd; draft:true = fast preview + draft_cache for 08 enhance
// Run: node 05-video-t2v-draft-5s.js ["prompt"]
import { writeFileSync } from "node:fs";
import { submit, pollToDone, downloadSample, out } from "./lib/bfl.js";

const prompt =
  process.argv[2] ??
  "Two actors walk through checkered marble hall, slow push-in, dust in light beams. Audio: footsteps echo, low room hum. No on-screen text.";
const sub = await submit("/v1/flux-3-video", {
  mode: "t2v",
  prompt,
  duration: 5, // min billable; use 5 for all tests
  resolution: "hd", // drafts reject non-hd; fhd/qhd/uhd cost more
  aspect_ratio: "16:9",
  generate_audio: false, // true for keeper; false saves time on tests
  draft: true,
});
const done = await pollToDone(sub.polling_url, "t2v-draft", 5000);
await downloadSample(done.result.sample, out("05-t2v-draft-5s.mp4"));
if (done.result.draft_cache) {
  // draft_cache is a download URL (bin) — save URL for 08-video-draft-enhance
  writeFileSync(out("05-draft-cache-url.txt"), done.result.draft_cache);
  console.log("draft_cache URL saved — feed to 08 for full-quality render");
}
