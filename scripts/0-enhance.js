// 0 — enhance a keeper draft to full quality (draft_enhance replays the draft_cache bundle).
// Run (from scripts/): node 0-enhance.js <draft-name> [fhd]
//   <draft-name> = outputs file stem, e.g. adv-f1-talk2-12s
//   needs outputs/<name>-draft-cache.bin (preferred) or <name>-cache-url.txt
// Out: outputs/<name>-enhanced-hd.mp4 (or -enhanced-fhd.mp4)
import { readFileSync, existsSync } from "node:fs";
import { submit, pollToDone, downloadSample, out } from "./flux/lib/bfl.js";

const name = process.argv[2];
if (!name) throw new Error("usage: node 0-enhance.js <draft-name> [fhd]  (e.g. node 0-enhance.js adv-f1-talk2-12s)");
const fhd = (process.argv[3] ?? "").toLowerCase() === "fhd";

let draft_cache;
const bin = out(`${name}-draft-cache.bin`);
const urlTxt = out(`${name}-cache-url.txt`);
if (existsSync(bin)) {
  // .bin holds the raw bundle bytes — the API wants base64(bundle), so always encode
  draft_cache = readFileSync(bin).toString("base64");
  console.log(`using bundle ${bin}`);
} else if (existsSync(urlTxt)) {
  draft_cache = readFileSync(urlTxt, "utf8").trim();
  console.log(`using URL ${urlTxt} (must be within expiry window)`);
} else {
  throw new Error(`no draft_cache for ${name} — need ${bin} or ${urlTxt}`);
}

const sub = await submit("/v1/flux-3-video", {
  mode: "draft_enhance",
  draft_cache,
  resolution: fhd ? "fhd" : "hd",
});
const done = await pollToDone(sub.polling_url, `enhance-${name}`, 5000);
await downloadSample(done.result.sample, out(`${name}-enhanced-${fhd ? "fhd" : "hd"}.mp4`));
console.log("done — compare against the draft before locking it in");
