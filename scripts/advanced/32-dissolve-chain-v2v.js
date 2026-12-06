// 32 — dissolve chain HERO (option B): v2v continuation step by step
// Skill: flux-3-keyframes-continuation (v2v row). Write FROM the ending, carry momentum.
// Chain: demo-5s -> heaven -> dissolve -> hell/zombie. One action + one camera move each.
// Run:
//   node 32-dissolve-chain-v2v.js heaven [clip] [draft=true]
//   node 32-dissolve-chain-v2v.js dissolve [clip] [draft=true]
//   node 32-dissolve-chain-v2v.js hell [clip] [draft=true]
import { readFileSync, existsSync, statSync, writeFileSync } from "node:fs";
import { submit, pollToDone, downloadAll, collectArtifacts, out } from "../flux/lib/bfl.js";

const stage = process.argv[2] ?? "heaven";
const clipArg = process.argv[3];
const draft = (process.argv[4] ?? "true").toLowerCase() === "true";

const DEFAULTS = {
  heaven: "demo-5s-720p.mp4",
  dissolve: "adv-heaven-5s.mp4",
  hell: "adv-dissolve-5s.mp4",
};
const clipName = clipArg ?? DEFAULTS[stage] ?? DEFAULTS.heaven;
const clip = existsSync(clipName) ? clipName : out(clipName);
if (!existsSync(clip)) throw new Error(`missing ${clip} — run previous stage first`);
if (statSync(clip).size > 50 * 1024 * 1024) throw new Error("clip >50MiB — trim first");

// Continuity contract on every prompt: exactly two people + same camera (fixes 3rd-runner + stutter fails)
const PROMPTS = {
  heaven:
    "Continue from the walkers' existing forward momentum. The checkered marble walls and floor dissolve outward into volumetric heaven clouds as the camera keeps the same slow push-in. Exactly two people keep walking, same faces, same costumes, same pace. Light breaks through the clouds from the upper right and floods the frame. No cuts, no transitions, no on-screen text.",
  dissolve:
    "Continue from the bright cloud walk. The heaven clouds darken and tear from the far edge toward camera into burning hell embers as the camera keeps the same slow push-in. Exactly two people keep walking, same faces, same costumes, same pace, embers lifting around them. No cuts, no on-screen text.",
  hell:
    "Continue from the ember walk. They run forward through burning ruins, ashen skin with glowing ember cracks, faces recognizable, as the camera keeps the same trailing push-in. Exactly two people, same faces, same costumes, fire and smoke around, ground glowing. No cuts, no on-screen text.",
};
if (!PROMPTS[stage]) throw new Error(`unknown stage '${stage}' — heaven|dissolve|hell`);

console.log(`stage=${stage} clip=${clip} draft=${draft}`);
const sub = await submit("/v1/flux-3-video", {
  mode: "v2v",
  prompt: PROMPTS[stage],
  start_video: readFileSync(clip).toString("base64"),
  duration: 5, // v2v 5-15; keep 5 for tests, extend keepers later
  resolution: "hd",
  aspect_ratio: "16:9",
  generate_audio: false, // add bed with 34-audio-pass on keepers
  draft,
});
const done = await pollToDone(sub.polling_url, `dissolve-${stage}`, 6000);
const fname = stage === "heaven" ? "adv-heaven-5s.mp4" : stage === "dissolve" ? "adv-dissolve-5s.mp4" : "adv-hell-5s.mp4";
await downloadAll(done.result, out(fname));
const { draftCaches } = collectArtifacts(done.result);
if (draftCaches.length && /^https?:\/\//i.test(draftCaches[0])) writeFileSync(out(fname.replace(".mp4", "-cache-url.txt")), draftCaches[0]);
console.log(`done ${fname} — review seam with 35-review-scorecard.js, then feed as input to next stage`);
