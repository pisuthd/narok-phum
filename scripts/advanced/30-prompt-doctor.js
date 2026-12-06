// 30 — prompt doctor: validate a beat BEFORE spending credits
// Skill: flux-3-prompt-doctor. No API call. Outputs READY / NEEDS INFO / REVISE + route.
// Run:
//   node 30-prompt-doctor.js heaven
//   node 30-prompt-doctor.js '{"subject":"...","action":"...","camera":"..."}'
import { writeFileSync } from "node:fs";
import { out } from "../flux/lib/bfl.js";

const PRESETS = {
  heaven: {
    use: "heaven dissolve bridge (option B step 1)",
    route: "v2v",
    source: "outputs/demo-5s-720p.mp4",
    subject: "exactly two people walking, same faces and costumes",
    action: "checkered marble walls and floor dissolve into bright heaven clouds",
    environment: "volumetric clouds, light breaking through",
    camera: "same slow push-in, no cut",
    audio: "soft wind + footsteps, no speech",
  },
  dissolve: {
    use: "worlds-dissolving bridge (option B step 2)",
    route: "v2v",
    source: "outputs/adv-heaven-5s.mp4",
    subject: "exactly two people walking, same faces and costumes",
    action: "heaven clouds darken and tear into burning hell embers",
    environment: "clouds to fire transition, embers in air",
    camera: "same slow push-in, no cut",
    audio: "wind fades, low fire rumble rises",
  },
  hell: {
    use: "hell run (option B step 3)",
    route: "v2v",
    source: "outputs/adv-dissolve-5s.mp4",
    subject: "exactly two people running, ashen skin, ember cracks, faces recognizable",
    action: "they run forward through burning ruins",
    environment: "fire, smoke, glowing cracks in ground",
    camera: "same trailing push-in, no cut",
    audio: "fire roar + footsteps, no speech",
  },
};

function diagnose(b) {
  const missing = [];
  for (const k of ["subject", "action", "camera"]) if (!b[k]) missing.push(k);
  if (missing.length) return { state: "NEEDS INFO", reason: `missing: ${missing.join(", ")}`, next: `add ${missing.join(", ")} to brief` };

  const conflicts = [];
  const cam = (b.camera ?? "").toLowerCase();
  if (cam.includes("locked") && cam.includes("track")) conflicts.push("locked-off camera + tracking");
  if (cam.includes("close-up") && cam.includes("establishing")) conflicts.push("extreme close-up + establishing view");
  const act = (b.action ?? "").toLowerCase();
  if (act.includes("hard cut") && (b.shot ?? "one continuous shot").includes("continuous")) conflicts.push("one continuous shot + hard cuts");
  if (/exact pixels|keep.*exactly|pixel-exact/i.test(JSON.stringify(b)) && /major.*change|different.*geometry/i.test(act)) conflicts.push("exact frame preservation + major geometric change");
  if (conflicts.length) return { state: "REVISE", reason: conflicts.join("; "), next: "pick one side of each conflict, one action + one camera move per 5s clip" };

  // action budget: flag multi-action briefs
  const actions = act.split(/ then | and then |, then /).length;
  const cameras = cam.split(/ then | and then /).length;
  const warnings = [];
  if (actions > 2) warnings.push(`action budget: ${actions} sequential actions — split into separate 5s clips`);
  if (cameras > 1) warnings.push("more than one camera move — keep a single push-in per clip");
  if (!/exactly two people/i.test(b.subject ?? "")) warnings.push("add 'exactly two people' to subject (prevents 3rd-runner drift)");
  if (!/same (faces|costumes|pace|camera)/i.test(JSON.stringify(b))) warnings.push("name continuity invariants explicitly (faces, costumes, pace, camera)");

  // route check
  const route = b.route ?? "v2v";
  const mediaOk = route === "t2v" ? true : Boolean(b.source);
  if (!mediaOk) return { state: "NEEDS INFO", reason: `route ${route} needs source media`, next: "set source clip or switch to t2v" };

  return { state: "READY", reason: `route ${route}, single action + single camera move`, next: route === "t2v" ? "run 31-cinematic-insert-t2v.js" : route === "i2v" ? "run 33-keyframe-bridge-i2v.js" : "run 32-dissolve-chain-v2v.js", warnings };
}

const arg = process.argv[2] ?? "heaven";
let brief;
try {
  brief = PRESETS[arg] ? { ...PRESETS[arg] } : JSON.parse(arg);
} catch {
  console.error(`unknown preset '${arg}'. presets: ${Object.keys(PRESETS).join(", ")} or pass JSON`);
  process.exit(1);
}

const verdict = diagnose(brief);
const handoff = { brief, verdict, assumptions: ["5s hd draft first", "16:9", "generate_audio false on tests", "no on-screen text unless requested"] };
console.log(JSON.stringify(handoff, null, 2));
writeFileSync(out("adv-brief-doctor.json"), JSON.stringify(handoff, null, 2));
console.log("saved outputs/adv-brief-doctor.json");
