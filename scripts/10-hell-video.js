// 10 — HELL escape video. Run AFTER reviewing script 9 still.
// escape = 1-pin 6s push-in | escape-back = 1-pin 6s dolly-back (separate shot, cutaway).
// causeway-escape/-back = same boards pinned on adv-still-h1-escape-causeway-1k.png (mother+lead on
//   causeway-1 slabs). Voice anchor IDENTICAL to escape boards (lead: low guarded adult male urgent
//   gentle, "Let's leave this place.") — hell geography only difference. Run 9-hell-stills.js escape-causeway first.
// hell-turn / hell-ridge / hell-drop = THREE OPTION takes, all v2v from the SAME start
//   (adv-h1-kill-demon-5s ending: demon walking toward lens, waist-up, push-in). Compare, choose final later.
//   Same line in every option: "You can't leave." Demon KEEPS WALKING throughout each take.
//   Talk2 pattern per option: continuation first (walking + push-in), line while walking, ONE camera move late:
//     turn = dolly-back reveal fissures | ridge = tilt-up to crest (+ asteroid strike/crater) | drop = tilt-down to lava.
//   Run any/all in any order (independent); enhance only the chosen final.
//   Run in order, REVIEW each seam before extending; assembly can trim the chain anywhere.
// chase-new = 10s v2v CONTINUE from adv-hell-causeway-escape-back-6s ending (backs running): camera cranes
//   UP behind pair to high angle looking down path — pair center running up-frame to glow, demon clear from
//   behind lower-center chasing same direction. No pan/no volcano (removed — clean background). Smooth move.
//   Demon speaks "You can't leave this place." on reveal; demon CLEAR from behind (back view, never small/distant).
// chase = 1-pin 6s reverse-angle reveal on adv-still-h1-chase-causeway2-1k.png (pair runs toward lens,
//   demon advances behind; demon line "You can't leave this place." — full phrase, cut from previous clip).
//   Camera RETREATS ahead of runners at sprint pace (locked 8s approach loomed as slow-mo — replaced).
//   Volcano HELD STILL in background (v1 motion/birds caused artifacts — removed); demon smoke-body locked
//   (translucent wisps, never solid). Run chase still first.
//   Single pin deliberate: escape-causeway still is the OPPOSITE (backs) angle — pinning it here would fight
//   the reverse reveal. Look consistency via ref chain causeway-1 -> causeway-2 -> chase still (same slabs).
// tunnel-escape = 1-pin 8s tracking follow UP tunnel stairwell on adv-still-h1-tunnel-escape-1k.png
//   (backs running up to surface light, no speech). Run 9-hell-stills.js tunnel-escape first.
// tunnel-block/-sep-new + surface-escape/tunnel-demon/surface-closed = ending: friend-demon blocks/fights lead,
//   him while mother escapes up, surface crack-b hall roots seal hole (gate gone), mother alone crying end.
//   Run 9-hell-stills.js tunnel-block / tunnel-sep / surface-mother first.
// Run (from scripts/): node 10-hell-video.js [escape|escape-back|causeway-escape|causeway-escape-back|chase|chase-new|tunnel-escape|tunnel-block|tunnel-sep|tunnel-sep-new|surface-escape|tunnel-demon|surface-closed|surface-closed-new|hell-turn|hell-ridge|hell-drop|all]
// Out: outputs/adv-hell-*.mp4 (+ cache-url.txt)
// Cost: ~$0.48 draft each (hell 10s higher). Enhance keepers later; review via advanced/35.
import { readFileSync, existsSync, writeFileSync, statSync } from "node:fs";
import { submit, pollToDone, downloadAll, collectArtifacts, out } from "./flux/lib/bfl.js";
import { basename } from "node:path";

const escapePair = out("adv-still-h1-escape-pair-1k.png");
const causewayEscape = out("adv-still-h1-escape-causeway-1k.png");
const chaseStill = out("adv-still-h1-chase-causeway2-1k.png");
const tunnelStill = out("adv-still-h1-tunnel-escape-1k.png");
const tunnelBlockStill = out("adv-still-h1-tunnel-block-1k.png");
const tunnelShockStill = out("adv-still-h1-tunnel-shock-1k.png");
const tunnelSepStill = out("adv-still-h1-tunnel-sep-1k.png");
const surfaceStill = out("adv-still-h1-surface-mother-1k.png");
const tunnelDemonStill = out("adv-still-h1-tunnel-demon-1k.png");
const surfaceCryStill = out("adv-still-h1-surface-cry-1k.png");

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
  const outName = `adv-hell-${name}-${b.duration}s.mp4`;
  const done = await pollToDone(sub.polling_url, `hell-${name}`, 6000);
  await downloadAll(done.result, out(outName));
  const { draftCaches } = collectArtifacts(done.result);
  if (draftCaches.length && /^https?:\/\//i.test(draftCaches[0])) writeFileSync(out(outName.replace(".mp4", "-cache-url.txt")), draftCaches[0]);
  console.log(`saved ${outName} (+cache-url)`);
}

const BOARDS = {
  "escape": {
    pins: [escapePair], duration: 6, audio: true,
    prompt:
      "This image opens the clip: tight chest-up two-shot mid-step toward the exit, bodies angled away, heads turned back over the shoulder past the lens, faces 3/4 to camera. " +
      "Near-locked eye-level hold with a slow 10% push-in, faces staying large and readable in soft white-gold light. In order: beat holding the look-back, " +
      "then the lead, low guarded adult male urgent gentle, says foreground and fully intelligible: \"Let's leave this place.\" " +
      "On the line they turn forward away from the lens and step on toward the soft glow, mist low around them. " +
      "Same ivory-white burial gown, same dark wool coat and cap, same blurred mist, no columns, no coffin, demon stays off-screen eyeline only. " +
      "Sound: luminous hush low under the line, soft footsteps on marble, breath quickening, cloth shift. No other voices, no music. " +
      "No on-screen text, no subtitles. One take, real-time, no cuts, two people only.",
  },
  "escape-back": {
    pins: [escapePair], duration: 6, audio: true,
    prompt:
      "This image opens the clip: tight chest-up two-shot mid-step toward the exit, bodies angled away, heads turned back over the shoulder past the lens, faces 3/4 to camera. " +
      "Slow dolly-back at their walking pace, eye-level, framing widening slightly as they step forward, faces staying readable but revealing more marble and mist path ahead. " +
      "In order: beat holding the look-back, then the lead, low guarded adult male urgent gentle, says foreground and fully intelligible: \"Let's leave this place.\" " +
      "On the line they turn forward away from the lens and walk on toward the soft glow as the camera retreats with them, mist low swirling around feet. " +
      "Same ivory-white burial gown, same dark wool coat and cap, same blurred mist, no columns, no coffin, demon stays off-screen eyeline only. " +
      "Sound: luminous hush low under the line, soft footsteps on marble growing steady, breath quickening, cloth shift. No other voices, no music. " +
      "No on-screen text, no subtitles. One retreating take, real-time, no cuts, two people only.",
  },
  "causeway-escape": {
    pins: [causewayEscape], duration: 6, audio: true,
    prompt:
      "This image opens the clip already in motion: seen from behind, mother and lead mid-stride on the large " +
      "foreground marble slab walking away from the lens along the slabs toward the exit glow, heads twisted " +
      "back over their shoulders looking back past the lens. Near-locked eye-level hold with a slow push-in from " +
      "behind, never moving to the front. In order: beat holding the look-back, then the lead, low guarded " +
      "adult male urgent gentle, says, foreground and fully intelligible: \"Let's leave this place.\" On the " +
      "line their heads turn forward and both break into a run away from the lens toward the glow — bodies keep " +
      "the same away direction, never toward camera — running strides landing on the cracked white marble slab " +
      "centers slab-to-slab across the gaps, feet never touching lava, gown and coat swinging with the run, " +
      "framing widening around them as they pull away toward the glowing path. Same ivory-white burial gown from " +
      "behind, same dark wool coat and cap from behind, same cracked slabs, lava lake, dark banks and exit glow, " +
      "demon stays off-screen eyeline only behind camera. Sound: lava bubbling low under the line, heat hiss, " +
      "footsteps quickening into a run striking marble, breath urgent, cloth swinging. No other voices, no " +
      "music. No on-screen text, no subtitles. One take, real-time, no cuts, two people only, backs to lens " +
      "throughout.",
  },
  "causeway-escape-back": {
    pins: [causewayEscape], duration: 6, audio: true,
    prompt:
      "This image opens the clip already in motion: seen from behind, mother and lead mid-stride on the large " +
      "foreground marble slab walking away from the lens along the slabs toward the exit glow, heads twisted " +
      "back over their shoulders looking back past the lens. The camera tracks forward from behind at their " +
      "walking pace, holding the same backs framing, never moving to the front, cracked slabs passing beneath " +
      "camera toward the glow. In order: beat holding the look-back, then the lead, low guarded adult male " +
      "urgent gentle, says, foreground and fully intelligible: \"Let's leave this place.\" On the line their " +
      "heads turn forward and both break into a run away from the lens toward the glow — bodies keep the same " +
      "away direction, never toward camera — and the camera quickens its tracking to match their running pace, " +
      "holding the backs framing as running strides land on the cracked white marble slab centers slab-to-slab " +
      "across the gaps, feet never touching lava, gown and coat swinging; midway one brief glance back over the " +
      "shoulder while running, then eyes forward to the path and the glow. Same ivory-white burial gown from " +
      "behind, same dark wool coat and cap from behind, same cracked slabs, lava lake, dark banks and exit glow, " +
      "demon stays off-screen eyeline only behind camera. Sound: lava bubbling low under the line, heat hiss, " +
      "footsteps quickening into a run striking marble, breath urgent, cloth swinging. No other voices, no " +
      "music. No on-screen text, no subtitles. One continuous tracking take from behind, real-time, no cuts, two " +
      "people only, backs to lens throughout.",
  },
  "chase": {
    pins: [chaseStill], duration: 6, audio: true,
    prompt:
      "This image opens the clip already in motion at real-time speed, never slow motion: mother and lead " +
      "sprint toward the lens on the foreground slabs at a full urgent running pace, full strides cycling fast; " +
      "far behind them on the receding slabs before the still volcano, the same tall emaciated figure made of " +
      "living black smoke walks toward the lens at a steady walking pace — a translucent smoke body dissolving " +
      "into wisps and tendrils at the edges, glowing ember-orange cracks across his torso and limbs, ember " +
      "eyes, black smoke boiling off his whole body, never a solid clothed figure. The camera retreats backward " +
      "ahead of the pair at their sprint pace, holding the same framing size, never moving around; the volcano, " +
      "lava lake and background stay completely still behind the demon. In order: the pair runs toward lens at " +
      "constant size, feet striking cracked white marble slab centers slab-to-slab, never touching lava, gown " +
      "and coat swinging hard, slabs streaming past beneath camera; the smoke figure advances on the slabs " +
      "behind them, growing larger, smoke trailing and boiling off his dissolving body. Midway he speaks in the " +
      "same deep layered inhuman voice, slow and clear: \"You can't leave this place.\" His line is foreground " +
      "and fully intelligible over the run. The clip ends at full real-time speed with the pair still sprinting " +
      "at the same size in the foreground and the smoke figure larger mid-frame advancing on the slabs before " +
      "the still volcano. Same faces, ivory-white burial gown, dark wool coat and cap, same translucent smoke " +
      "body with ember cracks and wisps, same slabs and lava lake. Sound: running footsteps striking marble " +
      "fast and steady, lava bubbling low, heat hiss, smoke hissing closer, deep rumble building under his line " +
      "and never masking it. No other voices, no music. No on-screen text, no subtitles. One retreating take " +
      "ahead of the runners at real-time speed throughout, no cuts, three figures only.",
  },
  "chase-new": {
    pins: [], src: out("adv-hell-causeway-escape-back-6s.mp4"), duration: 6, audio: true,
    prompt:
      "Continue from the final frames: the same mother and lead keep running away from the lens along the " +
      "slabs toward the exit glow at the same running pace, seen from behind, ivory gown and dark coat swinging, " +
      "strides landing on cracked white marble slab centers slab-to-slab, feet never touching lava. The camera " +
      "keeps tracking forward from behind at their running pace, holding the same backs framing. One continuous " +
      "unbroken take at real-time speed, never slow motion, no fade-in, no cuts, no jump — opens mid-motion on " +
      "the continuing run. She glances back briefly over her shoulder while running, then eyes forward to the " +
      "path. Then, in one slow continuous move, the camera cranes up behind the pair to a high angle looking " +
      "down along the causeway path — a single smooth rise, no cut, no jump, no flip: the pair stays " +
      "center-frame from behind running up-frame toward the distant exit glow at the top of frame; directly " +
      "behind them lower-center frame on the SAME slab path (same center line as the pair) the same tall smoke " +
      "figure is revealed CLEARLY FROM BEHIND — we see his back: a tall emaciated translucent body of living " +
      "black smoke dissolving into wisps and tendrils, glowing ember-orange cracks across his back and limbs, " +
      "black smoke boiling off his whole body, clearly visible as he advances in the same direction toward the " +
      "glow at a steady menacing pace, chasing them from behind on the same path, never frontal, never side-on. " +
      "He speaks in the same deep " +
      "layered inhuman voice, slow and clear: \"You can't leave this place.\" His line is foreground and fully " +
      "intelligible over the run. He stays DIRECTLY BEHIND the pair on the same slab path for the whole take — " +
      "centered behind them lower-frame, chasing from behind in the same direction toward the glow, never " +
      "beside them at the side, never in front of them, never passing or crossing them. End held high-angle: " +
      "exit glow top, pair center backs running away, demon lower-center directly behind them advancing. " +
      "Same faces, ivory-white burial gown, dark wool " +
      "coat and cap from behind, same smoke figure, cracks and wisps, same slabs and lava lake. Sound carries " +
      "across the boundary: running footsteps striking marble fast throughout, lava bubbling low, heat hiss, " +
      "wind rising during the crane-up, smoke hissing, deep rumble building under his line and never masking " +
      "it. No other voices, no music. No on-screen text, no subtitles. One continuous take at real-time speed " +
      "throughout, no fade, no jump cut, the single crane-up move only, three figures only.",
  },
  "tunnel-escape": {
    pins: [tunnelStill], duration: 7, audio: true,
    prompt:
      "This image opens the clip already in motion at real-time speed, never slow motion: seen from behind, " +
      "mother and lead run UP the steep stone steps away from the lens  " +
      ", heads twisted back glancing down toward lens. The camera tracks forward and up from behind at " +
      "their running pace, holding the same backs framing, never moving around; rough stone walls pass close on " +
      "both sides and the low ceiling slopes overhead along the climb. In order: beat holding the glance-back, " +
      "then their heads turn forward up-path, and both keep running up at full stride " +
       "low guarded adult male delivery: \"Hurry up!.\" His line is foreground and fully intelligible. " +
      ", feet striking worn stone step centers, gown and coat swinging, " +
      ", lower steps falling dark behind with the faint ember glow fading at the bottom edge. " +
      "Same ivory-white burial gown from behind, same dark wool coat and cap from behind, same narrow black " +
      "stone stairwell, worn steps, close walls and low ceiling, demon below behind camera never in frame. " +
      "Sound: running footsteps striking stone echoing up the stairwell, breath urgent, cloth swinging, deep " +
      "rumble far below fading under the steps. No on-screen text, no " +
      "subtitles. One continuous tracking take from behind at real-time speed throughout, no cuts, two people " +
      "only, backs to lens throughout.",
  },
  "tunnel-block": {
    pins: [tunnelBlockStill, tunnelShockStill], duration: 8, audio: true,
    prompt:
      "Two shots, one hard cut, real-time speed, no fade. SHOT ONE wide: locked camera at foot looking up; " +
      "mid-stairs the friend-become-demon stands full-body blocking the surface light, head lowered looking " +
      "down, ember eyes fixed DOWN at the pair below, smoke curling off him; mother and lead halted below backs to lens, faces turned UP " +
      "at him. He descends one step toward them, smoke trailing, and speaks deep layered inhuman, slow and " +
      "clear: \"What you did to me.\" Line foreground and fully intelligible. HARD CUT. SHOT TWO close " +
      "fronts: lead large center, mother behind his shoulder, both facing uphill UP AT him overhead — shocked, " +
      "eyes wide to him, mouths parted, his lowered head with ember eyes looking down at them and smoke blurred at top edge. Lead recoils shielding " +
      "mother, arm raised between them and him, pushing her up-path past the right wall. One sound bed: stone " +
      "step creak, smoke hiss, his line foreground in shot one, caught breath and scrambling footsteps in " +
      "shot two. No other voices, no music, no on-screen text.",
  },
  "tunnel-sep": {
    pins: [tunnelSepStill], duration: 7, audio: true,
    prompt:
      "This image opens the clip already in motion at real-time speed, never slow motion: camera locked at " +
      "the foot looking up; center-left mid-stairs the lead fights the changed friend — both hands gripping " +
      "the friend's chest and shoulder shoving him back, ember eyes and smoke wisps on the friend; mother " +
      "runs up past them close to the right wall toward the surface light at top. In order: lead drives the " +
      "friend-demon back hard against the LEFT WALL with a stone thud and locks him pinned there with both " +
      "forearms, friend struggling against the wall, smoke bursting off him, one arm pushing back at lead's " +
      "grip; mother keeps running up at full pace past them on the right, feet striking stone step centers, " +
      "gown swinging, shrinking toward the bright top opening; lead holds the pinned friend without releasing, " +
      "head turned urging mother up; mother exits the top of frame into surface light flare. End held: lead " +
      "still pinning the struggling friend-demon against the left wall on dark lower stairs, surface light " +
      "above now empty. Same torn patched linen and ember eyes on friend, same gown from behind, same coat " +
      "and cap front three-quarter, same narrow stairwell and walls. Sound: body hitting stone wall thud, " +
      "scuffling grapple and tearing cloth, smoke hissing bursting, running footsteps up stone echoing away, " +
      "deep rumble below, breath strained. No speech, no other voices, no music. No on-screen text, no " +
      "subtitles. One locked take at real-time speed throughout, no cuts, three figures only.",
  },
  "tunnel-sep-new": {
    pins: [], src: out("adv-hell-tunnel-block-6s.mp4"), duration: 7, audio: true,
    prompt:
      "This video continues seamlessly from its final frame at the same real-time speed with the same locked " +
      "camera at the foot looking up: mother and lead halted below facing up at the friend-become-demon " +
      "standing full-body center stairs head lowered looking down at them, smoke wisps curling off him. In " +
      "order: lead lunges UP the steps at him gripping his chest and shoulder with both hands shoving him " +
      "back hard against the LEFT WALL with a stone thud and pinning him there, friend-demon struggling " +
      "against the wall smoke bursting off him; lead pins him with both forearms head turned to mother " +
      "shouting in an urgent guarded adult male voice, foreground and clear: \"GO! Don't look back!\" On the " +
      "shout mother breaks RUNNING up past them close to the RIGHT wall, feet striking stone centers, gown " +
      "swinging, up toward the surface light and out the top of frame in flare. End held: lead still pinning " +
      "the struggling friend-demon against the left wall on the dark lower stairs, surface light above empty. " +
      "Same pale ashen torn patched linen friend head lowered with smoke wisps, same ivory gown from behind, " +
      "same dark coat and cap, same black stairwell walls and surface shaft. Sound: grapple scuffle, body " +
      "hitting stone thud, tearing cloth, smoke hissing bursting, his shout foreground staying clear over it, " +
      "her footsteps fleeing up stone echoing away, deep rumble low underneath. No other voices, no music. No " +
      "on-screen text, no subtitles. One locked take at real-time speed throughout, no cuts, three figures only.",
  },
  "surface-escape": {
    pins: [surfaceStill], duration: 6, audio: true,
    prompt:
      "This image opens the clip already in motion at real-time speed, never slow motion: mother alone pushing " +
      "up out of the root-torn floor hole onto the ruined hall floor, climbing clear and stepping away toward " +
      "camera-right across debris, ivory gown dusted, one hand pressed over her heart. Behind her the massive " +
      "gnarled roots stir and creak around the hole rim but the black stairwell " +
      "opening stays OPEN below, last light from underneath still glowing up — the gate NOT closed. She stops, " +
      "turns back three-quarter staring down into the open hole, breath hard, someone still below. End held: " +
      "her standing beside the open hole looking down, roots moving slowly, shut double doors back wall. Same " +
      "ruined hall, peeling walls, tall windows, root hole. Sound: roots creaking scraping stone, her climbing " +
      "gasp and feet on debris, deep rumble rising from the open hole. No speech, no other voices, no music. " +
      "No on-screen text, no subtitles. One locked eye-level take at real-time speed throughout, no cuts, one " +
      "person only.",
  },
  "tunnel-demon": {
    pins: [tunnelDemonStill], duration: 8, audio: true,
    prompt:
      "This image opens the clip already in motion at real-time speed, never slow motion: camera locked at " +
      "the foot looking up the narrow stairwell wide; lower-left the lead still fighting the pale torn-linen " +
      "friend pinned against the left brick wall, grappling straining, friend head lowered smoke wisps " +
      "curling. In order: thick black smoke begins pouring from the walls and ceiling cracks flooding the " +
      "stairwell, swallowing the surface shaft light; the fight slows and both freeze looking up as smoke " +
      "fills the upper tunnel; the smoke CONDENSES into a towering translucent demon figure standing upper " +
      "stairs center blocking the light, ember cracks glowing across its chest and arms, head lowered " +
      "looking down at lead, smoke boiling off its shoulders; the friend goes limp freed from lead's grip, " +
      "slumping down the left wall seated pale against the bricks; demon speaks in a deep layered inhuman " +
      "voice slow and clear down at lead: \"Your soul belongs to me.\" His line is foreground and fully " +
      "intelligible over the rumble. Lead backed down the steps trapped below facing up at the demon, smoke " +
      "swirling around his feet. End held: towering smoke demon upper stairs center, lead small below facing " +
      "up, friend slumped at left wall. Same torn patched linen ashen friend, same dark coat and cap, same " +
      "black brick stairwell walls and stairs. Sound: grapple scuffle slowing to stillness, smoke pouring " +
      "hiss swelling throughout, deep rumble rising low and never masking his line, cloth sliding as friend " +
      "slumps, lead's breath caught in horror. No other voices, no music. No on-screen text, no subtitles. " +
      "One locked take at real-time speed throughout, no cuts, three figures only.",
  },
  "surface-closed": {
    pins: [surfaceStill, surfaceCryStill], duration: 7, audio: true,
    prompt:
      "Two shots with one hard cut between them, one continuous sound bed across the cut, real-time speed " +
      "throughout, never slow motion, no fade. SHOT ONE wide eye-level: mother alone standing at the open " +
      "root-torn hole looking down into the black stairwell, head turned back three-quarter; the massive " +
      "roots suddenly whip and twine CLOSED over the hole sealing the crack completely in a burst of dust, " +
      "last light from below dying out with a stone thud; she flinches back a step as plaster falls. HARD " +
      "CUT. SHOT TWO close crying face: mother front three-quarter large, tears tracking both cheeks, mouth " +
      "trembling on a caught sob, wet eyes lifted three-quarter, sealed dark roots blurred behind her " +
      "shoulders; her head drops one beat then lifts sobbing. End held close on her crying face. Same ivory gown " +
      "dusted, same ruined hall, cold daylight, shut doors. Sound: roots cracking whipping shut, sealing thud, dust fall, " +
      "her sob breath carrying across the cut, then hushed silence. No speech, no other " +
      "voices, no music. No on-screen text, no subtitles.",
  },
  "surface-closed-new": {
    pins: [], src: out("adv-hell-surface-escape-6s.mp4"), duration: 10, audio: true,
    prompt:
      "Continue seamlessly from the final frames at the same real-time pace in one continuous take, no cuts: " +
      "same wide eye-level ruined hall, mother standing at the right edge in profile hand on her chest staring " +
      "left and down at the OPEN root hole center foreground, massive roots framing the black stairwell below, " +
      "shut double doors back wall, tall windows right cold daylight. In order: the roots suddenly whip and " +
      "twine CLOSED sealing the hole completely in a burst of dust, last light from below dying out; she " +
      "flinches back to the right wall sinking down SITTING on the floor against the wall beside the windows, " +
      "gown pooling around her folded legs; her head drops to her chest shoulders shaking as sobs build; she " +
      "lifts a wet three-quarter FACE toward lens tears tracking down both cheeks mouth trembling sobbing " +
      "openly; camera makes one slow push-in late ending close on her full crying face held. Same ivory gown " +
      "dusted dirtied hem, same hall roots doors windows. Sound: roots cracking whipping shut, sealing stone " +
      "thud, dust falling, cloth as she sinks and sits on stone, sobs building breath catching, then hushed " +
      "hold. No speech, no other voices, no music. No on-screen text, no subtitles. One person only.",
  },
  "hell-turn": {
    pins: [], src: out("adv-h1-kill-demon-5s.mp4"), duration: 10, audio: true,
    prompt:
      "Continue from the final frames: the same tall smoke figure keeps walking toward the lens at the same pace " +
      "as the previous shot, waist-up and large in frame, ember cracks glowing bright across his chest and arms, " +
      "black smoke boiling off his body around his shoulders, white-gold cloud banks behind him, the polished " +
      "marble floor at the bottom of frame. The camera continues the same slow push-in at the same pace. One " +
      "continuous unbroken take, no cuts. As he walks on, thin ember-orange fissures begin cracking across the " +
      "marble at the bottom of frame, spreading outward from beneath his steps, ember light crawling toward the " +
      "lens, mist greying to ash low around him. While still walking, without stopping, he speaks in the same " +
      "deep layered inhuman voice, slow and clear: \"You can't leave.\" His line is foreground and fully " +
      "intelligible, ember cracks flaring brighter on the line. Then, in one slow continuous move, the camera eases " +
      "its push-in to a stop and dollies back, widening to full-body and revealing the ember-veined marble floor " +
      "around his feet as the fissures widen to glowing seams, then matching his walking pace so he stays full-body " +
      "walking on across the fissured marble as the camera settles, cloud banks darkening red-black from the " +
      "ground up. Same " +
      "figure, same ember cracks, same marble now veined with ember seams. No other people enter. Sound carries " +
      "across the boundary: deep cresting rumble building underneath, smoke hissing closer, his soft steps and " +
      "marble cracking sharp then low, his line foreground with the rumble staying low and never masking it, heat " +
      "hiss swelling after. No music, no other voices. No on-screen text, no subtitles. One continuous take, " +
      "real-time motion, no cuts, one figure only.",
  },
  "hell-ridge": {
    pins: [], src: out("adv-h1-kill-demon-5s.mp4"), duration: 10, audio: true,
    prompt:
      "Continue from the final frames: the same tall smoke figure keeps walking toward the lens at the same pace " +
      "as the previous shot, waist-up and large in frame, ember cracks glowing bright across his chest and arms, " +
      "black smoke boiling off his body around his shoulders, white-gold cloud banks behind him, the polished " +
      "marble floor at the bottom of frame. The camera continues the same slow push-in at the same pace. One " +
      "continuous unbroken take, no cuts. As he walks on, thin ember-orange fissures begin cracking across the " +
      "marble at the bottom of frame, spreading outward from beneath his steps, ember light crawling toward the " +
      "lens. Behind him the glowing cloud banks collapse and push upward into a black volcanic ridge, an ash " +
      "column boiling up behind his silhouette. High behind the ridge an asteroid streaks down trailing ember " +
      "fire, growing larger as it falls, and strikes the ridge slope behind him in a burst of sparks and ash; a " +
      "glowing shockwave pulse ripples through the low mist, floor seams flaring brighter, sparks raining " +
      "downwind, a smoking crater glowing on the ridge where it struck. Unfazed, still walking, he speaks in the " +
      "same deep layered inhuman voice, slow and clear: \"You can't leave.\" His line is foreground and fully " +
      "intelligible, crater glow pulsing brighter on the line. Then, in one slow continuous move, the camera eases " +
      "its push-in to a stop, dollies back at his walking pace widening to full-body and tilts up to the smoking " +
      "ridge crest towering above, easing back down a few degrees to settle with walking figure and crest both in " +
      "frame on the fissured marble, mist greying darker to ash and swirling faster in the shockwave's wake. Same " +
      "figure, same ember cracks, same ridge with smoking crater. No other people enter. Sound carries across the " +
      "boundary: deep cresting rumble building, rock groaning far behind, the asteroid's falling whistle and " +
      "impact boom rolling through, stone cracking, smoke hissing, ash wind rising, his line foreground with the " +
      "rumble staying low and never masking it, sparks crackling faintly after. No music, no other voices. No " +
      "on-screen text, no subtitles. One continuous take, real-time motion, no cuts, one figure only.",
  },
  "hell-drop": {
    pins: [], src: out("adv-h1-kill-demon-5s.mp4"), duration: 10, audio: true,
    prompt:
      "Continue from the final frames: the same tall smoke figure keeps walking toward the lens at the same pace " +
      "as the previous shot, waist-up and large in frame, ember cracks glowing bright across his chest and arms, " +
      "black smoke boiling off his body around his shoulders, white-gold cloud banks behind him, the polished " +
      "marble floor at the bottom of frame. The camera continues the same slow push-in at the same pace. One " +
      "continuous unbroken take, no cuts. As he walks on, thin ember-orange fissures begin cracking across the " +
      "marble at the bottom of frame, spreading outward from beneath his steps; the marble cracks wider and falls " +
      "away at the sides of frame into a glowing lava lake below, slab edges crumbling softly and ember-lit, heat " +
      "shimmer rising, mist greying to ash low around him. Unfazed, still walking, he speaks in the same deep " +
      "layered inhuman voice, very slow: \"You can't leave.\" His line is foreground and fully intelligible, lava " +
      "flaring brighter below on the line. Then, in one slow continuous move, the camera eases its push-in to a " +
      "stop, dollies back at his walking pace widening to full-body and tilts down, settling to reveal the full " +
      "lava lake glowing beneath and around the last slab while he keeps walking across it toward the lens, slab " +
      "edges ember-lit, cloud banks darkening red-black with ember glow behind him, ash wind swelling. Same " +
      "figure, same ember cracks, same fissured marble becoming lava lake. Peaceful menace, no blood, no injury. " +
      "No other people enter. Sound carries across the boundary: deep cresting rumble building underneath, stone " +
      "settling and crumbling low, marble cracking sharp then low, lava bubbling and hissing below, smoke hissing, " +
      "ash wind rising, his soft steps, his line foreground with the bubbling staying low and never masking it, " +
      "heat hiss swelling after. No music, no other voices. No on-screen text, no subtitles. One continuous take, " +
      "real-time motion, no cuts, one figure only.",
  },
};

const arg = (process.argv[2] ?? "").toLowerCase();
const names = !arg ? ["hell-turn"] : arg === "all" ? Object.keys(BOARDS) : [arg];
for (const n of names) if (!BOARDS[n]) throw new Error(`unknown '${process.argv[2]}' — pick: escape | escape-back | causeway-escape | causeway-escape-back | chase | chase-new | tunnel-escape | tunnel-block | tunnel-sep | tunnel-sep-new | surface-escape | tunnel-demon | surface-closed | surface-closed-new | hell-turn | hell-ridge | hell-drop | all`);
for (const n of names) {
  const b = BOARDS[n];
  if (b.src && !existsSync(b.src)) { console.log(`skip ${n}: missing ${b.src}`); continue; }
  if (b.src && statSync(b.src).size > 50 * 1024 * 1024) throw new Error(`${b.src} >50MiB — trim/compress first (v2v limit)`);
  const missingPins = (b.pins ?? []).filter((p) => !existsSync(p));
  if (missingPins.length) {
    const presets = missingPins.map((p) => basename(p).replace(/^adv-still-h1-/, "").replace(/-1k\.png$/, "").replace(/\.png$/, ""));
    console.log(`skip ${n}: missing still(s) ${missingPins.map((p) => basename(p)).join(", ")} — run node 9-hell-stills.js ${presets.join(" ")} first AND review`);
    continue;
  }
  await board(n, b);
}
console.log("done — review each draft before the next: node advanced/35-review-scorecard.js ..\\outputs\\adv-hell-*.mp4");
