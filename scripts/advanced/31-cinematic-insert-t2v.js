// 31 — cinematic inserts (t2v standalone shots, no supplied media)
// Skill: flux-3-cinematic-inserts + field-guide.md. One cause -> response -> payoff per clip.
// Lanes: heaven-light (atmospheric light in medium), hell-ignition (tactile contact),
//        marble-reflection (wet reflections bridge). Draft first, judge event legibility.
// Run: node 31-cinematic-insert-t2v.js [heaven-light|hell-ignition|marble-reflection] [draft=true]
import { writeFileSync } from "node:fs";
import { submit, pollToDone, downloadAll, collectArtifacts, out } from "../flux/lib/bfl.js";

const lane = process.argv[2] ?? "heaven-light";
// const draft = (process.argv[3] ?? "true").toLowerCase() === "true";
const draft = true;

const PROMPTS = {
  "heaven-light": [
    "Opening frame: vast volumetric clouds filling a bright white-gold sky, soft sun disc high right.",
    "Visible cause: a slow shaft of sunlight breaks through the cloud deck from the upper right.",
    "Physical response: light floods downward through mist, cloud edges ignite gold and part outward.",
    "Payoff: open radiant sky with drifting light rays, clean edit point on full brightness.",
    "Same sky geometry throughout, one continuous slow push-in, no cuts, no people, no text.",
    "Audio intent: soft high wind bed with a low warm swell under the breakthrough.",
  ].join(" "),
  "hell-ignition": [
    "Opening frame: close macro of cracked ashen ground, faint ember glow in the fissures, dark smoke air.",
    "Visible cause: a single spark lands center-frame on the crack edge.",
    "Physical response: flame crown races outward along the fissures in one direction, embers lift, ground glows.",
    "Payoff: full frame of crawling fire lines and rising embers, usable fire bed still.",
    "Same ground plane throughout, locked-off macro, no cuts, no people, no text.",
    "Audio intent: deep fire crackle and low roar rising with the flame front.",
  ].join(" "),
  "marble-reflection": [
    "Opening frame: glossy black-and-white checkered marble floor, low angle, smoky air.",
    "Visible cause: heat shimmer ripples across the floor from the far edge toward camera.",
    "Physical response: checker reflections warp into molten ribbons, orange lava light bleeds up through the tiles, then settles into a glowing cracked floor.",
    "Payoff: stable lava-cracked marble floor glowing under smoke, clean bridge frame.",
    "Same floor plane and camera throughout, slow push-in only, no cuts, no people, no text.",
    "Audio intent: low stone groan bending into fire rumble as the floor turns.",
  ].join(" "),
};

if (!PROMPTS[lane]) throw new Error(`unknown lane '${lane}' — pick ${Object.keys(PROMPTS).join(", ")}`);

console.log(`lane=${lane} draft=${draft}`);
const sub = await submit("/v1/flux-3-video", {
  mode: "t2v",
  prompt: PROMPTS[lane],
  duration: 5,
  resolution: "hd", // drafts force hd; fhd costs more — upscale keepers with 11 later
  aspect_ratio: "16:9",
  generate_audio: false,
  draft
});
const done = await pollToDone(sub.polling_url, `insert-${lane}`, 6000);
const fname = `adv-insert-${lane}-5s.mp4`;
await downloadAll(done.result, out(fname));
const { draftCaches } = collectArtifacts(done.result);
if (draftCaches.length && /^https?:\/\//i.test(draftCaches[0])) {
  writeFileSync(out(`adv-insert-${lane}-cache-url.txt`), draftCaches[0]);
  console.log(`draft_cache URL saved — enhance keeper with 08 pattern (draft_enhance replays same generation)`);
}
console.log(`done ${fname} — review with 35-review-scorecard.js before enhancing`);
