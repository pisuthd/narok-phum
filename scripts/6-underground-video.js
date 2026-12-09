// 6 — UNDERGROUND DESCENT video. Run AFTER reviewing script 5 still.
// descent = 1-pin 8s: frontal slow push down the stairs with them, friend asks, lantern gutters,
//   lead answers. Lantern-only black; all extras in.
// Run (from scripts/): node 6-underground-video.js [descent|all]
// Out: outputs/adv-u1-descent-8s.mp4 (+ cache-url.txt)
// Cost: ~$0.48 draft. Enhance keepers later; review via advanced/35.
import { readFileSync, existsSync, writeFileSync, statSync } from "node:fs";
import { submit, pollToDone, downloadAll, collectArtifacts, out } from "./flux/lib/bfl.js";

const descent = out("adv-still-u1-descent-1k.png");

async function board(name, b) {
  const kind = b.src ? "v2v" : b.pins.length === 0 ? "t2v" : "i2v";
  console.log(`board ${name}: mode=${kind} pins=${b.pins.length} duration=${b.duration}s draft=true audio=${b.audio === true}`);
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
  const outName = `adv-u1-${name}-${b.duration}s.mp4`;
  const done = await pollToDone(sub.polling_url, `u1-${name}`, 6000);
  await downloadAll(done.result, out(outName));
  const { draftCaches } = collectArtifacts(done.result);
  if (draftCaches.length && /^https?:\/\//i.test(draftCaches[0])) writeFileSync(out(outName.replace(".mp4", "-cache-url.txt")), draftCaches[0]);
  console.log(`saved ${outName} (+cache-url)`);
}

const BOARDS = {
  "descent": {
    pins: [descent], duration: 8, audio: true,
    prompt:
      "This image opens the clip: the two men walk toward the viewer at a natural steady pace through " +
      "a flat underground stone passage, faces forward, every step careful and cautious, testing the " +
      "ground, shoulders slightly hunched, the lead\'s lantern burning steady and bright in front of them. " +
      "Faces stay readable in warm lantern light throughout the whole take, never falling below a dim glow; " +
      "wet rock walls close on both sides catch a faint cold bounce. The camera holds steady as they walk. " +
      "friend asks, hushed and curious: \"Where does this lead us?\" His line is foreground and fully " +
      "intelligible. Then the lead turns fully to the lens and speaks the line on his visible face, " +
      "flat and certain: \"We\'ll see.\" " +
      "His line is foreground and fully intelligible. They walk on toward the lens, faces lit throughout. " +
      "Same two men, same faces, same coats, same capped lead, same lantern-only black, same passage " +
      "throughout. " +
      "Sound: hollow echo under careful steps, cold water drips answering from the dark, lantern flame " +
      "burning steady, dead air otherwise. No other voices, no music. " +
      "No on-screen text, no subtitles. One steady hold at their walking pace, continuous real time, no cuts, no new people.",
  },
};

const arg = (process.argv[2] ?? "").toLowerCase();
const names = !arg ? ["descent"] : arg === "all" ? Object.keys(BOARDS) : [arg];
for (const n of names) if (!BOARDS[n]) throw new Error(`unknown '${process.argv[2]}' — pick: descent | all`);
for (const n of names) {
  const b = BOARDS[n];
  if (b.src && !existsSync(b.src)) { console.log(`skip ${n}: missing ${b.src}`); continue; }
  if (b.src && statSync(b.src).size > 50 * 1024 * 1024) throw new Error(`${b.src} >50MiB — trim/compress first (v2v limit)`);
  if (b.pins.some((p) => !existsSync(p))) { console.log(`skip ${n}: missing stills — run node 5-underground-stills.js first AND review them`); continue; }
  await board(n, b);
}
console.log("done — review each draft before the next: node advanced/35-review-scorecard.js ..\\outputs\\adv-u1-*.mp4");
