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
    "One held front view, eye level, no cuts. Starting with the frightened friend kneeling on polished white " +
    "marble, his panicked breath shortens and color drains from his face as his eyes widen. A thin ribbon " +
    "of soft gold light begins rising from his chest while a long dark shadow creeps across the marble toward " +
    "him from off-screen. As his eyes lose focus and go glassy, his strength gives out completely—the sudden " +
    "weight knocks him sideways, his shoulder and hip slamming heavily onto the solid marble floor while one " +
    "hand slaps down hard to brace himself. He lands with a heavy impact, his body rocking once as low mist " +
    "swirls up around him and the gold ribbon streams out of his chest, curling away into the air. He settles " +
    "into his final collapsed pose on one hip, trembling fading into stillness with open, unfocused eyes as the " +
    "dark shadow rests over him. Same polished white marble, same cloud banks on both sides, same warm glow, " +
    "same clothes and face throughout, with grounded contact shadows and a faint pale reflection holding on " +
    "the floor. Sound: ragged breath thinning, a sharp gasp as he drops, heavy cloth rustle and a solid thud " +
    "against marble, followed by a deep low rumble settling into a quiet hush. No speech, no music. No on-screen " +
    "text, no subtitles. Real-time motion, one man only, no new people.",
},
"fell-hold": {
  src: out("adv-h1-kill-drain-7s.mp4"), duration: 5, audio: true,
  prompt:
    "Continue seamlessly from the previous shot: the friend starts collapsed on one hip with one hand braced " +
    "on the polished white marble and unfocused, half-open eyes. As his remaining strength fades, his braced " +
    "arm gives way and his upper body slowly slumps down, his head resting heavily onto the marble floor as " +
    "his eyelids flutter shut into a deep, peaceful sleep. At the same time, a faint, translucent golden wisp " +
    "of his soul detaches gently from his chest and drifts forward smoothly toward the camera lens before " +
    "dissolving into the air. His body goes completely limp and still on the ground. Camera holds eye-level, " +
    "locked steady with no movement. Thin mist drifts low across the marble, cloud banks hold on both sides, " +
    "and grounded contact shadows stay beneath him. Sound: a final soft exhale, gentle cloth rustle as his " +
    "head meets the floor, a faint ethereal shimmer, and a low hush settling. No speech, no music. No on-screen " +
    "text, no subtitles. Real-time motion, no cuts, one man only.",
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
      "Opening and closing pinned, eye-level, camera held. First the open empty coffin, then mother and lead facing each " +
      "other. In order: the mother steps unsteadily out; the lead steps in and steadies her by the arm; beat; the lead, low " +
      "guarded adult male, gentle: \"Are you all right?\" foreground and fully intelligible. Beat; the mother, adult female soft " +
      "wondering: \"Oh... you came to help me.\" foreground and fully intelligible. Same white marble, same cloud banks both " +
      "sides, no columns, contact shadows holding. No smoke. Sound: hush under lines, soft cloth and steps on marble, low warmth " +
      "underneath. No music. No on-screen text, no subtitles. Real-time, no cuts, two people only.",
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
