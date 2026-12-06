// 17 — camera track TEST (5s). No GUI: Blender optional, OpenCV does the test solve.
// Outputs (used by 20-comp):
//   outputs/camera-motion.json        — per-frame dx/dy/scale/rot + cumulative path
//   outputs/camera-track-preview.mp4  — original | stabilized side-by-side
// Run: node 17-local-camera-track.js [clip]  (default ../outputs/demo-5s-720p.mp4)
// Blender final solve (later, still headless): see printed command at end.
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join, dirname, basename, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
function resolveInput(arg, fallback) {
  if (!arg) return fallback;
  for (const c of [arg, resolve(process.cwd(), arg), join(root, arg), join(root, "outputs", basename(arg))]) {
    if (existsSync(c)) return c;
  }
  return arg;
}
const clip = resolveInput(process.argv[2], join(root, "outputs", "demo-5s-720p.mp4"));
if (!existsSync(clip)) throw new Error(`missing ${clip} — run 12 first`);

const py = spawnSync("python",
  [join(root, "scripts", "local", "17-track.py"), clip, join(root, "outputs", "camera-motion.json"), join(root, "outputs", "camera-track-preview.mp4")],
  { stdio: "inherit" });
if (py.status !== 0) throw new Error("17-track.py failed — pip install opencv-python numpy");
console.log("saved outputs/camera-motion.json + camera-track-preview.mp4");
console.log("Blender 5.3 headless final (later):");
console.log(`  & "C:\\Program Files\\Blender Foundation\\Blender 5.3\\blender.exe" --background --python scripts/blender/17b-blender-solve.py -- ${clip}`);
