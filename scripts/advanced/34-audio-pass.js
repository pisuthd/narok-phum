// 34 — audio pass: add FLUX-native bed to a KEEPER clip (not a test)
// Skill: flux-3-audio-dialogue. Name every layer; causal SFX; mix hierarchy.
// generate_audio:true only here (tests stay silent). Final loudness/EQ/ducking in post (28-VSE).
// Run: node 34-audio-pass.js <keeper.mp4> [heaven|hell|narration] [draft=false] [outName]
import { readFileSync, existsSync, statSync } from "node:fs";
import { submit, pollToDone, downloadAll, out } from "../flux/lib/bfl.js";

const keeper = process.argv[2];
const bed = process.argv[3] ?? "heaven";
const draft = (process.argv[4] ?? "false").toLowerCase() === "true";
const outName = process.argv[5] ?? `adv-${bed}-audio-5s.mp4`;
if (!keeper || !existsSync(keeper)) throw new Error("pass <keeper.mp4> — only run on reviewed keepers (see 35)");
if (statSync(keeper).size > 50 * 1024 * 1024) throw new Error("clip >50MiB");

const BEDS = {
  heaven:
    "Keep the same walk and camera. Soft high wind bed stays low and diffuse under slow footsteps echoing on stone. A restrained warm swell enters beneath the final two seconds without masking the steps. No speech, no on-screen text.",
  hell:
    "Keep the same run and camera. Deep fire crackle and low roar lead, footsteps strike through it. As embers burst center-frame they hiss with one sharp transient. No speech, no on-screen text.",
  narration:
    'Keep the same walk and camera. Voiceover, calm female narrator, mid-20s, soft neutral accent, close-mic: "They walked out of the marble light, and the sky closed behind them." Line is foreground and fully intelligible. Wind and low fire rumble stay under it. No on-screen text, no subtitles.',
};
if (!BEDS[bed]) throw new Error(`unknown bed '${bed}' — heaven|hell|narration`);

console.log(`keeper=${keeper} bed=${bed} draft=${draft}`);
const sub = await submit("/v1/flux-3-video", {
  mode: "v2v", // continue same clip, adding the audio bed
  prompt: BEDS[bed],
  start_video: readFileSync(keeper).toString("base64"),
  duration: 5,
  resolution: "hd",
  aspect_ratio: "16:9",
  generate_audio: true,
  draft,
});
const done = await pollToDone(sub.polling_url, `audio-${bed}`, 6000);
await downloadAll(done.result, out(outName));
console.log(`done ${outName} — do final mix/ducking in post, never re-generate for loudness`);
