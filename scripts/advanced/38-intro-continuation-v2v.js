// 38 — intro continuation (v2v): extend a clip from its true ending.
// Skill: flux-3-keyframes-continuation (continuation row). Write FROM the ending,
// carry momentum/framing/subjects across the boundary, never recap completed action.
// Run:
//   node 38-intro-continuation-v2v.js [clip] [duration=8|10] [preset=busy-hall] [draft=true]
import { readFileSync, existsSync, statSync, writeFileSync } from "node:fs";
import { submit, pollToDone, downloadAll, collectArtifacts, out } from "../flux/lib/bfl.js";

const clipArg = process.argv[2] ?? "adv-shot2-follow-trim-5s.mp4";
const duration = parseInt(process.argv[3] ?? "8", 10);
const preset = process.argv[4] ?? "busy-hall";
const draft = ((process.argv[5] ?? "true")).toLowerCase() === "true";
if (!(duration >= 5 && duration <= 15)) throw new Error(`duration ${duration} out of v2v range 5-15`);

const clip = existsSync(clipArg) ? clipArg : out(clipArg);
if (!existsSync(clip)) throw new Error(`missing ${clip}`);
if (statSync(clip).size > 50 * 1024 * 1024) throw new Error("clip >50MiB — trim first");

const PROMPTS = {
  "busy-hall":
    "Continue from the footman's existing forward momentum: he keeps walking down the checkered marble hall toward the open double doors, sealed letter in hand, camera holding the same slow trailing follow behind him. As he advances, the empty hall comes alive around him — servants crossing with silver trays, courtiers in powdered wigs and brocade coats gathered in small conversing groups along the walls, a maid straightening chairs — an 18th-century German palace at morning business. Same footman from behind, same dark livery and cap, same hall geometry, same soft window daylight. One continuous movement, no cuts, no new camera moves, no on-screen text.",
  // V2 window-breach: v2v FROM V1x ending (mother at glass, soldiers beyond).
  // Rule: son enters BACK to camera (face hidden = no drift); exactly two maids scatter.
  "window-breach":
    "Continue from the woman at the window as the soldiers reach the glass. Panes shatter inward and soldiers in dark coats and tricorn hats climb through the broken windows with long matchlock muskets and run into the hall toward her, faces averted, glass shards glittering in the morning light. Her son sprints in from the side and plants himself before his mother with his back to the camera and arms spread guarding her, exactly two maids scattering back along the walls. Same hall, same morning light. One forward breach line, continuous real time, no cuts, no on-screen text.",
  // V1x alarm (Option B intro): pair + maids react, walk to windows, 90° pan, matchlock reveal.
  // Rule: write FROM V1-maids ending (instruction tableau), carry pair + exactly two maids.
  "windows-alarm":
    "Continue from the pair standing in the hall as a distant shout and bootfalls carry across the boundary. Mother and son turn toward the tall windows left and walk several paces that way to see, the two maids freezing mid-task then following a step behind, and the camera pans smoothly left with them through 90 degrees to the glass, settling on the courtyard beyond where a group of soldiers in dark coats and tricorn hats runs toward the palace with long matchlock muskets at their sides, faces averted, morning light flaring on the panes. Same pair, same gowns, same morning light, exactly two maids. One leftward pan with their walk, continuous real time, no cuts, no on-screen text.",
};
if (!PROMPTS[preset]) throw new Error(`unknown preset '${preset}' — pick ${Object.keys(PROMPTS).join(" | ")}`);

console.log(`continuation clip=${clip} duration=${duration} preset=${preset} draft=${draft}`);
const sub = await submit("/v1/flux-3-video", {
  mode: "v2v",
  prompt: PROMPTS[preset],
  start_video: readFileSync(clip).toString("base64"),
  duration,
  resolution: "hd",
  aspect_ratio: "16:9",
  generate_audio: false, // bed via 34-audio-pass on keepers
  draft,
});
const done = await pollToDone(sub.polling_url, `intro-${preset}-${duration}s`, 6000);
const tag = `adv-intro-${preset}-${duration}s`;
await downloadAll(done.result, out(`${tag}.mp4`));
const { draftCaches } = collectArtifacts(done.result);
if (draftCaches.length && /^https?:\/\//i.test(draftCaches[0])) writeFileSync(out(`${tag}-cache-url.txt`), draftCaches[0]);
console.log(`done ${tag}.mp4 — review seam with 35-review-scorecard.js before extending further`);
