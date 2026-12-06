// 35 — review scorecard (local QC, no BFL cost)
// Skill: flux-3-cinematic-inserts review-scorecard + flux-3-generate validate step.
// Drafts judged on 1-4 (utility, legibility, camera, continuity). Full renders add 5-6.
// Verdicts: Ship / Usable-with-defect / Experimental / Reject. Gate before 11-upscale.
// Run: node 35-review-scorecard.js <clip.mp4> [draft=true]
import { spawnSync } from "node:child_process";
import { existsSync, statSync } from "node:fs";

const clip = process.argv[2];
const isDraft = (process.argv[3] ?? "true").toLowerCase() === "true";
if (!clip || !existsSync(clip)) throw new Error("pass <clip.mp4>");

let FF = process.env.FFMPEG_PATH ?? "ffmpeg";
if (!process.env.FFMPEG_PATH) {
  const r = spawnSync("python", ["-c", "import imageio_ffmpeg; print(imageio_ffmpeg.get_ffmpeg_exe())"], { encoding: "utf8" });
  if (r.status === 0 && r.stdout.trim() && existsSync(r.stdout.trim())) FF = r.stdout.trim();
}
const probe = (args) => {
  const r = spawnSync(FF, ["-hide_banner", "-loglevel", "error", ...args], { encoding: "utf8", shell: FF === "ffmpeg" });
  return (r.stdout ?? "").trim();
};
// duration via ffprobe-style: use ffmpeg -i stderr parse (imageio binary has no ffprobe)
const info = spawnSync(FF, ["-hide_banner", "-i", clip], { encoding: "utf8", shell: FF === "ffmpeg" });
const stderr = info.stderr ?? "";
const dur = (stderr.match(/Duration: (\d+:\d+:\d+\.\d+)/) ?? [])[1] ?? "?";
const stream = (stderr.match(/Video:.*(?<!\d)(\d{3,4}x\d{3,4}).*?(\d+(?:\.\d+)?) fps/) ?? []);
const sizeMB = (statSync(clip).size / 1e6).toFixed(2);

console.log(`clip: ${clip} (${sizeMB} MB)`);
console.log(`container: duration=${dur} video=${stream[1] ?? "?"} fps=${stream[2] ?? "?"} mode=${isDraft ? "draft (judge 1-4)" : "full (judge 1-6)"}`);
console.log(`
1. Editorial utility — B-roll / bridge / detail / test? setup->event->payoff? usable open/end frame?
2. Physical legibility — cause visible? contact in right place? response direction plausible? no unmotivated sparks?
3. Composition/camera — deliberate center? event readable? ONE motivated move (locked default)? no reframe/zoom/drift?
4. Continuity — same set geometry? continuous real time? NO frozen/repeated frames, stutter, teleport, reset, late scene switch? EXACTLY two people throughout?${isDraft ? "" : `
5. Material/light — light reveals medium (not decor)? visible before->after? density restrained?
6. Audio — layers fit visible materials? effects caused by visible contact? requested layers present? sync slips acceptable for edit?` }
Verdict: Ship | Usable-with-defect (name defect + post fix) | Experimental | Reject
Rule: reject drafts for broken event / unreadable frame / continuity jump (never for softness — softness resolves on enhance).
Next: Ship -> ${isDraft ? "enhance chosen cache via 08 pattern, then 34-audio-pass on keeper" : "11-upscale keepers only"}; Reject -> change ONE ladder rung (geometry -> material/light -> comp -> duration), after 2 similar misses change concept.`);
