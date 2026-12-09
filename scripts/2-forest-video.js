// 2 — FOREST F1 video: boots walk (t2v) -> talk bridge (i2v 2-pin) -> knife beat (v2v) -> amulet (i2v).
// boots = t2v, knees-down only (no face risk). talk = talk-a -> talk-b pins, dialogue beats.
// knife = v2v FROM talk: hidden knife touch, suspicious glance, amulet drops. amulet = 1-pin push-in.
// If talk-a/b faces mismatch the stills, REGEN via script 1 first — never pin two different faces.
// Run (from scripts/): node 2-forest-video.js [boots|talk|knife|amulet|all]
// Out: outputs/adv-f1-{boots-5s,talk-8s,knife-8s,amulet-5s}.mp4 (+ cache-url.txt each)
// Cost: ~$0.30-0.50 each draft. Enhance keepers later via 08; review via advanced/35.
import { readFileSync, existsSync, writeFileSync, statSync } from "node:fs";
import { submit, pollToDone, downloadAll, collectArtifacts, out } from "./flux/lib/bfl.js";

const talkA = out("adv-still-f1-talk-a-1k.png");
const talkB = out("adv-still-f1-talk-b-1k.png");
const amulet = out("adv-still-f1-amulet-1k.png");

async function board(name, b) {
  const kind = b.src ? "v2v" : b.pins.length === 0 ? "t2v" : "i2v";
  console.log(`board ${name}: mode=${kind} pins=${b.pins.length} duration=${b.duration}s draft=true`);
  const sub = await submit("/v1/flux-3-video", {
    mode: kind,
    prompt: b.prompt,
    ...(kind === "i2v" ? { keyframes: b.pins.map((p) => readFileSync(p).toString("base64")) } : {}),
    ...(kind === "v2v" ? { start_video: readFileSync(b.src).toString("base64") } : {}),
    duration: b.duration,
    resolution: "hd",
    aspect_ratio: "16:9",
    generate_audio: b.audio === true,
    draft: true,
  });
  const outName = `adv-f1-${name}-${b.duration}s.mp4`;
  const done = await pollToDone(sub.polling_url, `f1-${name}`, 6000);
  await downloadAll(done.result, out(outName));
  const { draftCaches } = collectArtifacts(done.result);
  if (draftCaches.length && /^https?:\/\//i.test(draftCaches[0])) writeFileSync(out(outName.replace(".mp4", "-cache-url.txt")), draftCaches[0]);
  console.log(`saved ${outName} (+cache-url)`);
}

const BOARDS = {
  "boots": {
    pins: [], duration: 5, audio: true,
    prompt:
      "One continuous take in real-time speed. Low rear three-quarter tracking shot — behind and to " +
      "the side, never dead behind — following two walking men in early-1800s working dress " +
      "(dark wool coats, patched linen, worn boots and shoes), the frame filled with two pairs of boots " +
      "crunching dead leaves and churned wet mud on the black forest floor, lower legs driving, hems swaying, " +
      "a warm lantern glow swinging ahead of the shoes from the lead's hand, lighting the mud and leaves. " +
      "The camera glides forward with them stride for stride. The two men walk OUT OF STEP with each other: " +
      "natural uneven rhythm, one half a pace ahead, footfalls landing at different times, never synchronized. " +
      "Cold moonlight with mist glow. Exactly two walkers, faces never visible. " +
      "Sound: dry leaf crunch under every footfall at its own uneven timing, one twig snap, cold wind low " +
      "underneath. No speech, no music. No cuts, no text.",
  },
  "talk": {
    pins: [talkA], duration: 7, audio: true,
    prompt:
      "This image opens the clip. The camera tracks slowly beside the two walking men, pushing " +
      "gradually closer over the walk, holding both faces readable in the warm glow of the iron lantern " +
      "the lead carries in his left hand, its flame flickering as they move. In order: the friend turns to " +
      "the lead mid-stride and asks, young man in his early twenties, open and slightly breathless " +
      "from walking: \"Are we there yet?\" His line is foreground and fully intelligible. " +
      "A beat of footsteps passes; then the lead answers without turning, eyes fixed ahead, jaw tight, " +
      "low guarded delivery: \"We're very close.\" His line is foreground and fully intelligible. " +
      "They walk on into the dark between the trees. Same two men, same faces, same coats, " +
      "same night forest throughout. Footsteps crunching leaves and cold wind stay low under the lines; " +
      "no other voices, no music. No on-screen text, no subtitles. " +
      "One slow tracking line, continuous real time, no cuts, no new people.",
  },
  "talk2": {
    pins: [], src: out("adv-f1-talk-7s.mp4"), duration: 11, audio: true,
    prompt:
      "Continue from the final frames: the same two men walk on at the same pace, the same lantern lit " +
      "in the lead's left hand, the camera holding the same tracking line beside them. " +
      "The friend brightens, quickened with curiosity, glancing between the dark trees and the lead: " +
      "\"They say the mansion is full of gold — treasure behind every door!\" " +
      "His line is foreground and fully intelligible. A beat of footsteps passes; then the lead answers " +
      "without turning, eyes fixed ahead, flat and certain: \"Yes. My mother told me. It's all real.\" " +
      "His line is foreground and fully intelligible. They walk on a few more paces; then, in one slow " +
      "continuous move, the camera drifts back and around to walk behind them — their backs, the lantern " +
      "glow swinging between them — lowers and pushes past their boots to the forest floor ahead, where " +
      "a brass locket on a braided cord already lies sprung open in the dead leaves, its painted miniature " +
      "catching the moonlight. The camera settles on the gleaming locket as their footsteps fade up the path. " +
      "Same two men, same faces, same coats, same night forest throughout. " +
      "Sound: footsteps crunching leaves and cold wind stay low under the lines; no other voices. " +
      "Mid-move, a faint leaf rustle and dull thud from the leaves below; the steps fade as the camera settles. " +
      "No speech after the two lines, no music. " +
      "No on-screen text, no subtitles. One continuous take, real-time motion, no cuts, no new people.",
  },
  "amulet": {
    pins: [amulet], duration: 5, audio: true,
    prompt:
      "This image opens the clip. Quickening push-in on the open brass locket lying in dead leaves, " +
      "moonlight on the painted miniature inside; the earth shudders and the locket drops down into " +
      "the dark soil as if snatched from below, the earth sealing over it with thin seams of ember-orange " +
      "light cracking through and faint heat shimmer rising. The camera holds the sealed ember-seamed earth. " +
      "Same locket, same leaves, same night forest floor. " +
      "Sound: cold wind low; a deep soil groan under the shudder; a low fire hiss as the ember seams crack. " +
      "No speech, no music. One fast push into one sinking, continuous real time, no cuts, no people, no text.",
  },
};

const arg = (process.argv[2] ?? "").toLowerCase();
const names = !arg ? ["boots"] : arg === "all" ? Object.keys(BOARDS) : [arg];
for (const n of names) if (!BOARDS[n]) throw new Error(`unknown '${process.argv[2]}' — pick: boots | talk | talk2 | amulet | all`);
for (const n of names) {
  const b = BOARDS[n];
  if (b.src && !existsSync(b.src)) { console.log(`skip ${n}: missing ${b.src} — run talk first`); continue; }
  if (b.src && statSync(b.src).size > 50 * 1024 * 1024) throw new Error(`${b.src} >50MiB — trim/compress first (v2v limit)`);
  if (b.pins.some((p) => !existsSync(p))) { console.log(`skip ${n}: missing stills — run node 1-forest-stills.js first AND review them`); continue; }
  await board(n, b);
}
console.log("done — review each draft before the next: node advanced/35-review-scorecard.js ..\\outputs\\adv-f1-*.mp4");
