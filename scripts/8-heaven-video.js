// 8 — HEAVEN HALL video. Run AFTER reviewing script 7 stills.
// exit 7 (2-pin exit-empty → exit-wowed: walk-in + "What is this place?") | reveal 5 | talk 8 |
// point 6 (1-pin point: "Look.") | coffin 6 (1-pin: breath fogs, heartbeat starts).
// Run (from scripts/): node 8-heaven-video.js [floor|reveal|talk|point|coffin|all]
// Out: outputs/adv-h1-{...}-{5,6,8}s.mp4 (+ cache-url.txt each)
import { readFileSync, existsSync, writeFileSync, statSync } from "node:fs";
import { submit, pollToDone, downloadAll, collectArtifacts, out } from "./flux/lib/bfl.js";

const HALL = out("adv-still-h1-hall-wide-1k.png");
const TALK = out("adv-still-h1-talk-heaven-1k.png");
const POINT = out("adv-still-h1-point-1k.png");
const COFFIN = out("adv-still-h1-coffin-close-1k.png");
const DEMON = out("demon-ref.png");
const KNEEL = out("adv-still-h1-kneel-front-1k.png");

async function board(name, b) {
  const kind = b.src ? "v2v" : b.pins && b.pins.length === 0 ? "t2v" : "i2v";
  console.log(`board ${name}: mode=${kind} pins=${b.pins ? b.pins.length : 0} duration=${b.duration}s draft=true audio=${b.audio === true}`);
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
  const outName = `adv-h1-${name}-${b.duration}s.mp4`;
  const done = await pollToDone(sub.polling_url, `h1-${name}`, 6000);
  await downloadAll(done.result, out(outName));
  const { draftCaches } = collectArtifacts(done.result);
  if (draftCaches.length && /^https?:\/\//i.test(draftCaches[0])) writeFileSync(out(outName.replace(".mp4", "-cache-url.txt")), draftCaches[0]);
  console.log(`saved ${outName} (+cache-url)`);
}

const BOARDS = {
  "exit": {
  pins: [
    out("adv-still-h1-tunnel-faces-1k.png"),       // first frame
    out("adv-still-h1-exit-wowed-front-1k.png"),   // last frame
  ],
  refs: [out("adv-still-h1-exit-empty-1k.png")],   // environment only; remove if your pipeline doesn't take refs with pins
  duration: 12, audio: true,
    prompt:
      "One continuous shot, no cuts. The first frame is the two men coming down the dark stone stairwell " +
      "toward the lens, mouths closed, mid-stride; the last frame is the two men still walking through " +
      "the glowing cloud hall, mid-stride, never stopped. The camera stays in front of them and slowly " +
      "dollies straight back, keeping the same framing, retreating at the speed they walk. " +
      "0-5s: the men keep descending steadily through the narrow stairwell, stone walls at their " +
      "shoulders, the white-gold glow ahead of them growing brighter on their faces, always mid-stride. " +
      "5-8s: the camera backs out through the stairwell mouth into the cloud hall, the men step out of " +
      "the dark onto the glowing cloud floor, mist around their legs, the black mouth now behind them, " +
      "and they walk on without slowing. " +
      "8-12s: still walking through the clouds, the friend — young man in his early twenties — lifts his eyes to the glow; his lips part " +
      "slowly and his mouth opens in awe. He breathes, open and slightly breathless with wonder: \"What is this place?\", his voice clear and in " +
      "the foreground, and they walk on through the end of the shot. Hold their forward motion to the " +
      "last frame as the lead, beside him, stares with narrowed suspicion. Two tiny blurred cupids wheel " +
      "far above in the glow. " +
      "Same two men, same faces, same clothes, same capped lead, throughout. " +
      "Sound: footsteps echoing on stone in the stairwell, the echo opening into a luminous hush as they " +
      "step out, soft footsteps walking on, his breath, then the line. High pure stillness after. " +
    "Only the friend speaks. No music, no other voices. No on-screen text, no subtitles.",
},
"hallwide": {
  pins: [
    out("adv-still-h1-hall-wall-1k.png"),   // first: cloud bank right + far coffin visible in left gap
    HALL,                                   // last: wide hall, same far coffin
  ],
  duration: 6, audio: true,
  prompt:
    "One continuous slow pan right, no cuts. Opens on close white-gold cloud bank right, far hall visible " +
    "left through the gap. Pan right on level horizon as bank slides left and clears to full wide hall: polished " +
    "marble with thin mist, cloud walls converging to sunburst glow. Tiny far center throughout, fixed scale: " +
    "glass coffin flat on marble with small sleeping figure, tiny still dark silhouette beside it with pinprick " +
    "ember eyes. Same floor, banks, glow. Sound: luminous hush, faint air, low rumble underneath. Early, friend " +
    "off-screen — young adult man early 20s, natural adult male voice, open breathless wonder: \"What is this place?\" " +
    "clear foreground. Not a child, not deep. Only friend speaks. No music, no new people, no on-screen text, no subtitles.",
},
  "betrayal": {
  pins: [out("adv-still-h1-betrayal-1k.png"), out("adv-still-h1-betrayal-shadow-1k.png")],
  duration: 8,
  audio: true,
  prompt:
    "Opening and closing frames pinned, high oblique, camera held. First the shove, last the kneel. In order: " +
    "the lead drives forward and the shove completes in silence; the friend buckles to his knees under the lead's hand " +
    "heavy on his shoulder, held down. Beat. The lead, same low guarded delivery as before, adult male low register, flat " +
    "and certain, spoken slowly in clear English with a pause between sentences: \"I did what you told me. Now return my " +
    "mother.\" His line foreground and fully intelligible, no other sound over it. Beat. Then the friend, young adult male " +
    "voice, panicked breath, staring at the lead: \"Hey — what did you do? Who IS this guy?!\" His line foreground and fully " +
    "intelligible. Same marble, same cloud banks both sides, no columns, same clothing, contact shadows holding. " +
    "No coffin, no silhouette in frame, no smoke, no new people. Sound: shove impact first, then quiet for the lines, shoes " +
    "scraping marble low, deep rumble staying low underneath, never masking speech. No music. No on-screen text, no subtitles. " +
    "One held view, real-time, no cuts."
},
  "kill-demon": {
    pins: [out("adv-still-h1-demon-cloud-1k.png")], duration: 5, audio: true,
    prompt:
      "This image opens the clip. One slow push-in camera. The same tall smoke " +
      "figure stands motionless on polished white marble with dense cloud banks both sides, no columns. Smoke boils off " +
      "its body toward the lens as the push closes, ember cracks flare brighter, ember eyes hold unblinking. With" +
      "deep layered inhuman voice, slow: \"YES.\" foreground and fully intelligible. Same figure, same marble and clouds " +
      "throughout. Sound: deep cresting rumble, smoke hissing closer. No music. No on-screen text, no subtitles. One push " +
      "plus one boil, real-time, no cuts, no new people.",
  },
"kill-drain": {
  pins: [KNEEL, out("adv-still-h1-felled-1k.png")],
  duration: 7, audio: true,
  prompt:
    "Opening and closing pinned, same high viewpoint looking down gently, one slow soft push-forward with a slight tilt-down, no cuts. " +
    "Start: friend kneeling small center looking up past the lens with wonder, breath softening, becoming calm and still. " +
    "A soft translucent shadow veil drifts gently across the marble near him, thin mist tendrils soft in the air. " +
    "A soft ribbon of warm gold light rises gently from his chest and floats UP toward the soft glow, curling delicately. He eases sideways to rest, " +
    "settling softly onto one hip on the marble, hand resting down gently, mist swirling softly, warm glow staying soft as the light floats. " +
    "End: same peaceful resting pose as closing pin, veil resting lightly near him, ribbon floating above, reflection softened under the veil. " +
    "Same marble, same blurred banks, contact shadows holding. Sound: soft breath slowing, gentle cloth settle and soft marble touch, " +
    "deep warm low tone underneath, high thin shimmer on the ribbon, settling to hush. No speech, no music, peaceful fainting, no blood, no injury. No on-screen " +
    "text, no subtitles. Real-time motion, one man plus soft mist veil only, no new people.",
},
"fell-hold": {
  src: out("adv-h1-kill-drain-7s.mp4"), duration: 5, audio: true,
  prompt:
    "Continue seamlessly from the previous shot in the same high viewpoint looking down gently: the friend starts resting on one hip with one hand softly " +
    "on the polished white marble and calm, half-open eyes gazing up past the lens. His braced " +
    "arm eases down and his upper body slowly settles down, his head resting softly onto the marble floor as " +
    "his eyelids drift shut. At the same time, the soft golden ribbon still floats gently from his chest UP toward the soft glow before " +
    "dissolving softly, the translucent veil holding lightly near him with tendrils soft. His body becomes completely still and restful on the ground. Camera holds the high " +
    "view with only breathing drift, no push. Thin mist drifts low across the marble, cloud banks hold blurred behind, " +
    "and grounded contact shadows stay beneath him with reflection softened under veil. Sound: a final soft exhale, gentle cloth settle as his " +
    "head meets the floor, a faint ethereal shimmer as the ribbon fades softly, and a low hush settling. No speech, no music, peaceful rest, no blood, no injury. No on-screen " +
    "text, no subtitles. Real-time motion, no cuts, one man plus soft veil only.",
},
  "coffin": {
    pins: [COFFIN], duration: 6, audio: true,
    prompt:
      "This image opens the clip. One slow push toward her upper body through the curved glass, camera staying " +
      "outside the glass, holding face, gown, folded hands and white marble in frame, white-gold cloud-hall light " +
      "diffusing around her, polished white marble floor and soft cloud glow holding in the blurred background. " +
      "Same ivory-white burial gown, hands folded at waist. Her breath fogs the glass faintly at her lips, then " +
      "clears. Nothing else moves, same woman, same dress, same glass, same coffin flat on the white marble " +
      "throughout. No silhouette, no other people enter. " +
      "Sound: luminous hush; her slow breath under glass; then, faint beneath it all, a single heartbeat " +
      "starting — hers. No speech, no music. One slow push, real-time motion, no cuts, no text.",
  },
  "wake": {
    src: out("adv-h1-coffin-6s.mp4"), duration: 6, audio: true,
    prompt:
      "Continue from the ending: same woman, same gown, same glass coffin on white marble. Her eyes open slowly, " +
      "breath deepens, fingers stir once at her waist, head turns slightly toward lens. Glass stays, camera holds " +
      "the slow push. Same marble and cloud glow throughout. Sound: hush, her deeper breath, heartbeat steadying. " +
      "No speech, no music. Real-time, no cuts, no new people.",
  },
  "reunion": {
    pins: [out("adv-still-h1-coffin-open-1k.png"), out("adv-still-h1-reunion-1k.png")], duration: 10, audio: true,
    prompt:
      "Opening and closing frames are pinned: same open glass coffin low in frame, same marble, same soft light. " +
      "Near-locked eye-level hold beside the coffin, background only softly blurred white-gold mist, no columns, no architecture. " +
      "In order: tight on the empty open coffin; the mother stirs and sits up INSIDE the coffin, upper body rising above the rim; " +
      "the lead drops to his knees on the marble OUTSIDE beside the coffin to her right, knees on marble outside the coffin, leans to her eye level and steadies her by the upper arm, " +
      "eye contact held — she inside, he kneeling outside, coffin holds her only; beat; the lead, low guarded adult male, gentle: " +
      "\"Are you all right?\" His line is foreground and fully intelligible. Beat; the mother, adult female soft wondering: " +
      "\"Oh... you came to help me.\" Her line is foreground and fully intelligible. Same coffin, same gown, same coat and cap, " +
      "contact shadows holding. Sound: luminous hush staying low under the lines, soft cloth and glass breath, knees settling on marble, low warmth " +
      "underneath. No music. No on-screen text, no subtitles. One near-locked take, real-time, no cuts, two people: woman in coffin, man kneeling beside it only.",
  },
};

const arg = (process.argv[2] ?? "").toLowerCase();
const names = !arg ? ["exit"] : arg === "all" ? Object.keys(BOARDS) : [arg];
for (const n of names) if (!BOARDS[n]) throw new Error(`unknown '${process.argv[2]}' — pick: ${Object.keys(BOARDS).join(" | ")} | all`);
for (const n of names) {
  const b = BOARDS[n];
  if (b.src && !existsSync(b.src)) { console.log(`skip ${n}: missing ${b.src}`); continue; }
  if (b.src && statSync(b.src).size > 50 * 1024 * 1024) throw new Error(`${b.src} >50MiB — trim/compress first (v2v limit)`);
  if (b.pins && b.pins.some((p) => !existsSync(p))) { console.log(`skip ${n}: missing stills — run node 7-heaven-stills.js first AND review them`); continue; }
  await board(n, b);
}
console.log("done — review each draft before the next: node advanced/35-review-scorecard.js ..\\outputs\\adv-h1-*.mp4");
