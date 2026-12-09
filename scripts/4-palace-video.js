// 4 — PALACE ARRIVAL video. Run AFTER reviewing script 3 stills.
// backs = night walk-in 6s (thunder) | fronts = face walk-in 6s ("We're here.") | fronts-walk = v2v pass-through 6s | backs2 = dawn walk-in 8s (two lines) | enter = doors entry 8s.
// Run (from scripts/): node 4-palace-video.js [backs|fronts|fronts-walk|backs2|enter|all]
// Out: outputs/adv-p2-{backs-6s,backs2-8s,enter-8s}.mp4 (+ cache-url.txt each)
import { readFileSync, existsSync, writeFileSync, statSync } from "node:fs";
import { submit, pollToDone, downloadAll, collectArtifacts, out } from "./flux/lib/bfl.js";

const backs = out("adv-still-p2-backs-1k.png");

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
  const outName = `adv-p2-${name}-${b.duration}s.mp4`;  const done = await pollToDone(sub.polling_url, `p2-${name}`, 6000);
  await downloadAll(done.result, out(outName));
  const { draftCaches } = collectArtifacts(done.result);
  if (draftCaches.length && /^https?:\/\//i.test(draftCaches[0])) writeFileSync(out(outName.replace(".mp4", "-cache-url.txt")), draftCaches[0]);
  console.log(`saved ${outName} (+cache-url)`);
}

const BOARDS = {
  "backs": {
    pins: [backs], duration: 6, audio: true,
    prompt:
      "This image opens the clip already in motion: the broken gate caught mid-swing from their push, " +
      "both men stepping through it mid-stride. They walk slowly on toward the dark palace without " +
      "breaking pace, every step careful and reluctant, " +
      "shoulders hunched, the lead's lantern trembling faintly in his hand, the friend lagging half a step, " +
      "the camera tracking slowly with them from behind. In order: groaning metal and slow uneven footsteps " +
      "crunching on the drive; then the lead speaks without turning, low and quiet: \"We're here.\" " +
      "His line is foreground and fully intelligible. They keep their slow fearful pace; then lightning " +
      "splits the sky and the ruined facade flashes white, followed by a deep thunder crack rolling over " +
      "the forecourt, and they flinch but walk on. Same two men, same coats, same gate, same palace, same night. " +
      "Footsteps and cold wind stay low under the line; the thunder comes after the line, never masking it. " +
      "No other voices, no music. No on-screen text, no subtitles. " +
      "One slow tracking line at their fearful pace, continuous real time, no cuts, no new people.",
  },
  "fronts": {
    pins: [out("adv-still-p2-fronts-1k.png")], duration: 6, audio: true,
    prompt:
      "This image opens the clip already in motion: both men walking toward the lens through mist between the open gates, mid-stride and not in step. " +
      "Steady unhurried pace, the friend half a pace behind glancing sideways, lantern swaying. " +
      "Static camera, they grow slightly larger as they approach. " +
      "Cold early-morning light, pale fog, same gates, same road, same dim grey-blue dawn throughout. " +
      "In order: footsteps and wind low; in the first two seconds the lead says cold and flat at a natural speaking pace, low and clipped, breath fogging in the morning air, eyes ahead: \"We're here.\" " +
      "His line is foreground and fully intelligible. They walk on without stopping. " +
      "Same two men, same coats, same lantern, same gates, same early morning throughout. " +
      "No other voices, no music. No on-screen text, no subtitles. " +
      "One near-locked hold, continuous real time, no cuts, no new people.",
  },
  "fronts-walk": {
    pins: [out("Frame-00698.png")], duration: 6, audio: true,
    prompt:
      "This image opens the clip already in motion: the same two men walking toward the lens through mist between the open gates, mid-stride and not in step, the friend half a pace behind. " +
      "They keep a slow weary pace, each step careful and uneven on the wet road with natural weight shift and loose arm swing, never marching, never synchronized. Coats stir faintly, lantern sways heavy in the lead's right hand. " +
      "Static camera as they drift closer and pass close by. " +
      "Same two men, same coats, same lantern, same gates, same road, same dim grey-blue dawn throughout. " +
      "Sound: steady uneven footsteps passing close, cold morning wind, coats shifting, one distant crow. No speech, no music. " +
      "No on-screen text, no subtitles. One static hold, continuous real time, no cuts, no new people.",
  },
  "gatefind": {
    pins: [], src: out("adv-p2-enter-8s.mp4"), duration: 5, audio: true,
    prompt:
      "Continue from the final frames: the two men walk a few more paces into the decayed hall, " +
      "their steps slowing until both come to a complete stop. Both lower their gaze DOWN to the floor, " +
      "the lead keeping his iron lantern raised and burning in his left hand throughout, its light pooling on the boards at their feet. " +
      "They stand still, looking down, listening. The camera eases to a hold on the two stopped figures. " +
      "Same two men, same coats, same lantern, same decayed hall throughout. " +
      "Sound: footsteps slowing and dying into stillness; cold draft curling past; lantern flame " +
      "breathing; one distant timber creak. No speech, no music. " +
      "One continuous take, real-time motion, no cuts, no new people, no on-screen text.",
  },
  "cracka": {
    pins: [out("adv-still-p2-crack-a-1k.png")], duration: 5, audio: true,
    prompt:
      "This image opens the clip. Slow push toward the hairline split in the rococo paneling, blackness " +
      "seeping from the fissure, fine dust trickling down its length. Nothing else moves. " +
      "Same hall, same decay, same cold light throughout. " +
      "Sound: cold draft; dust ticking faintly down the crack; one faint stone-settling groan from deep in " +
      "the wall. No speech, no music. One slow push, real-time motion, no cuts, no people, no text.",
  },
  "crackb": {
    pins: [out("adv-still-p2-crack-b-1k.png")], duration: 5, audio: true,
    prompt:
      "This image opens the clip. The camera pushes toward the root-knotted stairwell with extreme " +
      "slowness — barely breathing forward, the framing tightening almost imperceptibly over the full " +
      "five seconds. Within the held frame the roots sway continuously, soil sifts steadily down into " +
      "the blackness below, one strand snapping back mid-clip. Mystery held, nothing revealed. " +
      "Same wall, door, roots, steps and decay throughout. " +
      "Sound: root creaks riding each sway, grit trickling down, cold draft swelling and falling; " +
      "then from far below, a deep sub-bass pulse twice like a slow heartbeat, one low stone groan " +
      "beneath it. Over it all a dark thriller score builds from the first frame: deep pulsing low " +
      "strings under everything, a thin high dissonant thread joining in the final two seconds. " +
      "No speech. Near-imperceptible slow push, living frame, real-time motion, no cuts, " +
      "no people, no text.",
  },
  "crackc": {
    pins: [out("adv-still-p2-crack-c-1k.png")], duration: 5, audio: true,
    prompt:
      "This image opens the clip. Slow push toward the collapsed paneling and the hole dropping as worn " +
      "stone steps into blackness, gilt fragments strewn on the dulled marble, dust sifting down. " +
      "Nothing else moves. Same wall, same decay, same cold light throughout. " +
      "Sound: cold draft; plaster grit trickling; one heavy stone-settling groan from the wall. " +
      "No speech, no music. One slow push, real-time motion, no cuts, no people, no text.",
  },
  "descent": {
    pins: [out("adv-still-p2-crack-b-1k.png"), out("adv-still-p2-descent-in-1k.png")], duration: 6, audio: true,
    prompt:
      "Opening and closing frames are pinned: the same root-knotted breach. In order: the empty breach " +
      "holding a beat; the two men step into frame from the foreground, backs to the camera, the lead's " +
      "lantern raised, walking slowly and naturally to the rift, dark coat and worn cap on the lead, " +
      "patched linen on the bareheaded friend; the friend hangs back a half-step, scared: \"You sure about this?\" " +
      "His line is foreground and fully intelligible. They descend into the dark and step down out of frame, " +
      "the lantern glow shrinking to nothing. Same wall, roots and breach throughout. " +
      "Sound: footsteps entering, his scared line, root creaks, steps gaining a hollow echo going down, " +
      "cold draft swelling past, then only wind and breathing dark. One continuous take, real-time motion, " +
      "no cuts, no text.",
  },
  "enter": {
    pins: [out("adv-still-p2-doors-wide-1k.png"), out("adv-still-p2-entry-decayed-1k.png")], duration: 8, audio: true,
    prompt:
      "Opening and closing frames are pinned: the same decayed double doors, the same decayed hall. " +
      "In order: tight on the closed doors filling the frame, black seams shut; they part inward as " +
      "the camera pulls back through the doorway with the two men stepping in, the lead's lantern raised; " +
      "the camera follows behind them as the lantern light crawls across dust-sheeted shapes and the dead " +
      "chandelier, settling on their backs moving into the dark hall. " +
      "Same two men, same coats, same lantern, same decayed hall throughout. " +
      "Sound: doors groaning open, footsteps gaining a cold stone echo, lantern flame breathing, " +
      "one distant timber creak, cold draft under all. No speech, no music. " +
      "No on-screen text, no subtitles. One continuous pull-back into a follow, real-time motion, " +
      "no cuts, no new people.",
  },
};

const arg = (process.argv[2] ?? "").toLowerCase();
const names = !arg ? ["backs"] : arg === "all" ? Object.keys(BOARDS) : [arg];
for (const n of names) if (!BOARDS[n]) throw new Error(`unknown '${process.argv[2]}' — pick: backs | fronts | fronts-walk | enter | gatefind | cracka | crackb | crackc | descent | all`);
for (const n of names) {
  const b = BOARDS[n];
  if (b.src && !existsSync(b.src)) { console.log(`skip ${n}: missing ${b.src} — run backs first`); continue; }
  if (b.src && statSync(b.src).size > 50 * 1024 * 1024) throw new Error(`${b.src} >50MiB — trim/compress first (v2v limit)`);
  if (b.pins.some((p) => !existsSync(p))) { console.log(`skip ${n}: missing stills — run node 3-palace-stills.js first AND review them`); continue; }
  await board(n, b);
}
console.log("done — review each draft before the next: node advanced/35-review-scorecard.js ..\\outputs\\adv-p2-*.mp4");
