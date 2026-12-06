// 33 — keyframe bridge (i2v): pin exact open + close frames, model fills between
// Skill: flux-3-keyframes-continuation (i2v rows). Use when 32-v2v drifts.
// 1 keyframe = opens clip pixel-exact (describe what MOVES, don't redescribe pixels).
// 2 keyframes = open+close pinned (describe stages in order, hold camera still).
// Run: node 33-keyframe-bridge-i2v.js <open.png> [close.png] [duration=5] [draft=true] [prompt-preset|free text]
//   Storyboard: pass 3-10 image files up front (ordered waypoints) + integer duration.
// Prompt presets: heaven-hell (2-pin), street-approach (2-pin exterior car),
//   car-interior (1-pin), palace-drift (3+ pin slow hall move), or free text.
import { readFileSync, existsSync, writeFileSync } from "node:fs";
import { submit, pollToDone, downloadAll, collectArtifacts, out } from "../flux/lib/bfl.js";

const open = process.argv[2];
if (!open || !existsSync(open)) throw new Error("pass <open.png> — e.g. outputs/plate-heaven.png");
// flexible args: up to 10 keyframe files (storyboard waypoints), then [duration] [draft] [prompt]
const rest = process.argv.slice(3);
const pinFiles = [open];
while (rest.length && pinFiles.length < 10 && existsSync(rest[0]) && !/^(true|false)$/i.test(rest[0]) && !/^\d+$/.test(rest[0])) pinFiles.push(rest.shift());
let duration = 5;
if (rest.length && /^\d+$/.test(rest[0])) duration = Number(rest.shift());
let draft = true;
if (rest.length && /^(true|false)$/i.test(rest[0])) draft = rest.shift().toLowerCase() === "true";
// anything left is a prompt preset name or free text (else a hardcoded guess would lie about your frames)
const promptArg = rest.join(" ").trim();
const hasClose = pinFiles.length >= 2;
const isStoryboard = pinFiles.length >= 3;
if (isStoryboard && (!Number.isInteger(duration) || duration < 5)) throw new Error("storyboard (3+ keyframes) needs integer duration >= 5");

const PRESET_PROMPTS = {
  "heaven-hell":
    "Opening and closing frames are pinned. In order: heaven clouds over the checkered floor brighten, then darken from the far edge, then tear into ember-lit hell as exactly two people walk through, same faces and costumes. Hold the camera still, no cuts, continuous real time, no on-screen text.",
  "street-approach":
    "Opening and closing frames are pinned. In order: the sedan holds center on the avenue at dusk rolling toward camera, then the camera pushes steadily toward the windshield as the car slows, the blonde woman driver's and capped passenger's faces growing larger through the glass, headlights and streetlights holding steady. Same sedan, same avenue, same dusk light. Straight push-in line, no cuts, continuous real time, no on-screen text.",
  "car-interior":
    "This image opens the clip. The camera pushes in slowly on the couple inside the driving sedan — blonde woman driving, capped man turning toward her — city lights streaming past the windows. Same car, same dusk light, continuous real time, no cuts, no on-screen text.",
  "palace-drift":
    "These frames are ordered waypoints of one slow move through the same palace hall at dusk. Pass through each in order: paneling, chandeliers and tall windows sliding steadily past as the viewpoint drifts along its line, warm interior light holding throughout. Same hall, same dusk light, same viewpoint family. Continuous real time, no cuts, no people, no on-screen text.",
  "palace-push":
    "Opening and closing frames are pinned. In order: the viewpoint pushes steadily forward into the palace hall, chandeliers and paneling parting past the lens as the room opens ahead, tall windows drawing nearer, settling into the closing frame deeper inside. Same hall, same dusk light. One forward line, no cuts, no people, no on-screen text.",
  "palace-pullback":
    "This image opens the clip. The camera pulls slowly back, the palace hall opening around the standing woman — portrait wall, paneling and tall windows widening into frame as she stays anchored, gaze lifting toward camera-left. Same woman, same gown, same dusk light. One backward line, continuous real time, no cuts, no people entering, no on-screen text.",
  "footman-hall":
    "This hall opens the clip. The camera follows steadily behind a liveried footman walking away down the palace gallery, sealed letter in hand, candlelit paneling sliding past on both sides. Same hall, same dusk light. One following line, continuous real time, no cuts, never show his face, no on-screen text.",
  "parlour-turn":
    "This image opens the clip. At a spoken word the woman begins turning toward camera from her bowed stance — hair and gown shifting with the turn — the footman motionless presenting the letter, his face kept exactly as pictured, the camera holding steady as her turn peaks. Same hall, same dusk candlelight. Continuous real time, no cuts, her face stays soft and unresolved, no on-screen text.",
  "parlour-offer":
    "This image opens the clip. He steps forward extending the sealed letter with both hands toward her; she lowers her gaze to it and reaches with both hands to take it; the camera holds steady on the exchange. Same hall, same dusk candlelight. Continuous real time, one exchange, no cuts, no new people, no on-screen text.",
  "gown-stare":
    "This image opens the clip already mid-moment: the camera drifts slowly toward the woman beside the portrait — at a faint distant sound her gaze lifts toward camera-left and holds, breath visibly slowing, candle flames leaning in the draft, dust drifting through window light, gown settling. Same woman, same gown, same hall, same dusk light. One slow push, continuous real time, no cuts, no fade, no new people, no on-screen text.",
  "gown-my-lady":
    "This image opens the clip already mid-moment: she wipes the paneled wall, tack-sharp in the foreground — behind her a footman crosses the background deliberately soft and out of focus, letter in hand, and stops. At his distant old voice she stills, turns fully in to the lens and holds the stare, then takes the sealed letter from his extended hand. Same woman, same gown, same dusk light. Shallow depth of field on her throughout, continuous real time, no cuts, no fade, no new people, no on-screen text.",
  "arrive-deliver":
    "Opening and closing frames are pinned. In order: the footman walks the last steps down the checkered hall toward the open doorway where the woman waits in her chamber, then stops and extends the sealed letter across the threshold as she bows to receive it. Same man, same hall, same chamber, same dusk light. One forward line into stillness, continuous real time, no cuts, no fade, never show faces clearly, no on-screen text.",
  "cleaner-approach":
    "Opening and closing frames are pinned. In order, at a natural unhurried pace: the kneeling woman scrubs the low wall panel; the dark-liveried capped footman steps in from frame right, takes two slow steps and comes to a complete stop an arm's length from her with the letter still at his side; she pauses, turns from the wall and looks up; only then does he lean slightly and extend the sealed letter down toward her as she reaches for it. Same woman, same footman, same wall and bucket, same daylight. He never lunges, the letter never moves before he has fully stopped. One continuous take, no cuts, no fade, faces never clearly visible, no on-screen text.",
  "gown-to-hall":
    "Opening and closing frames are pinned. In order: the camera pulls back from the woman beside the portrait, the palace hall opening around her — paneling, tall windows and chandelier widening — she turns toward camera-left and walks out of frame as if called, settling into the empty hall viewpoint. Same woman, same gown, same dusk light. One backward line, continuous real time, no cuts, no new people, no on-screen text.",
  "forest-walk":
    "These frames are ordered waypoints of one slow continuous walk through a dark horror forest at night. Pass through each in order: the pair steps in between gnarled black trees, walks the foggy path mid-stride with coats and dress moving, then settles into a moonlit clearing and slows. Same two people throughout — same faces, same clothes, exactly two people, no one entering or leaving. One slow push-in line, fog crawling, branches swaying, continuous real time, no cuts, no on-screen text.",
};

const keyframes = pinFiles.map((p) => readFileSync(p).toString("base64"));
let prompt;
if (isStoryboard) {
  prompt = (promptArg && (PRESET_PROMPTS[promptArg] ?? promptArg)) || PRESET_PROMPTS["palace-drift"];
} else if (hasClose) {
  prompt = (promptArg && (PRESET_PROMPTS[promptArg] ?? promptArg)) || PRESET_PROMPTS["heaven-hell"];
} else {
  prompt = (promptArg && (PRESET_PROMPTS[promptArg] ?? promptArg)) || PRESET_PROMPTS["car-interior"];
}

if (hasClose && duration < 5) throw new Error("2-keyframe bridge needs integer duration >= 5");

console.log(`keyframes=${keyframes.length} duration=${duration} draft=${draft}`);
console.log(`prompt: ${prompt.slice(0, 160)}...`);
const sub = await submit("/v1/flux-3-video", {
  mode: "i2v",
  prompt,
  keyframes, // pixel-exact pins; min 256x256 each
  duration,
  resolution: "hd",
  aspect_ratio: "16:9",
  generate_audio: false,
  draft,
});
const outName = `adv-bridge-${duration}s.mp4`;
const done = await pollToDone(sub.polling_url, "keyframe-bridge", 6000);
await downloadAll(done.result, out(outName));
const { draftCaches } = collectArtifacts(done.result);
if (draftCaches.length && /^https?:\/\//i.test(draftCaches[0])) writeFileSync(out(outName.replace(".mp4", "-cache-url.txt")), draftCaches[0]);
console.log(`done ${outName} — if ends drift, shorten duration or make the two ends more alike`);
