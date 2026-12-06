// 14 — TRUE background removal, local/free (checkerboard-safe — person-based, NOT chromakey)
// ffmpeg chromakey CANNOT work here: bg is black/white marble squares + reflections, no single color.
// Path A (default): Node imgly/BiRefNet per-frame — good test, can flicker on walk.
// Path B (video-stable): python RVM — printed at end, use for final.
// Run: node 14-local-bgremove.js [clip] [maxFrames=24] [--clean]
// Outputs: outputs/frames/f-*.png (src), outputs/masks/f-*.png (transparent person), outputs/person-green.mp4
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import { join, dirname, basename, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const rawArgs = process.argv.slice(2).filter((a) => a !== "--clean");
const wantClean = process.argv.includes("--clean");

function resolveInput(arg, fallback) {
  if (!arg) return fallback;
  for (const c of [arg, resolve(process.cwd(), arg), join(root, arg), join(root, "outputs", basename(arg))]) {
    if (existsSync(c)) return c;
  }
  return arg;
}
const clip = resolveInput(rawArgs[0], join(root, "outputs", "demo-5s-720p.mp4"));
const maxFrames = Math.max(1, Number(rawArgs[1] ?? 24)); // cap for cheap test; full 5s@8fps=40
if (!existsSync(clip)) throw new Error(`missing ${clip} — run: node 12-local-inspect-trim.js`);

let FF = process.env.FFMPEG_PATH ?? "ffmpeg";
try {
  const { createRequire } = await import("node:module");
  try {
    FF = createRequire(import.meta.url)("ffmpeg-static") ?? FF;
  } catch {}
} catch {}
if (FF === "ffmpeg") {
  const r = spawnSync("python", ["-c", "import imageio_ffmpeg; print(imageio_ffmpeg.get_ffmpeg_exe())"], { encoding: "utf8" });
  if (r.status === 0 && r.stdout.trim() && existsSync(r.stdout.trim())) FF = r.stdout.trim();
}

const framesDir = join(root, "outputs", "frames");
const masksDir = join(root, "outputs", "masks");
if (wantClean) {
  for (const d of [framesDir, masksDir]) if (existsSync(d)) rmSync(d, { recursive: true, force: true });
}
mkdirSync(framesDir, { recursive: true });
mkdirSync(masksDir, { recursive: true });

// 1) extract frames @8fps (cheap test rate; full quality uses fps=24 + scale 1280)
let r = spawnSync(FF, ["-y", "-hide_banner", "-loglevel", "error", "-i", clip, "-vf", "fps=8", `${framesDir}/f-%03d.png`], { stdio: "inherit", shell: FF === "ffmpeg" });
if (r.status !== 0) throw new Error("frame extract failed — install ffmpeg: npm i ffmpeg-static");
const frames = readdirSync(framesDir).filter((f) => f.endsWith(".png")).sort().slice(0, maxFrames);
if (!frames.length) throw new Error(`no frames in ${framesDir}`);
console.log(`${frames.length} frames (cap ${maxFrames}) from ${clip}`);

// 2) per-frame person matting — first run downloads ~40MB BiRefNet model, can take minutes
let done = 0, skipped = 0;
try {
  const { removeBackground } = await import("@imgly/background-removal-node");
  const { readFile, writeFile } = await import("node:fs/promises");
  for (const f of frames) {
    const outP = join(masksDir, f);
    if (existsSync(outP) && !wantClean) {
      skipped++;
      continue;
    }
    const t0 = Date.now();
    const buf = await readFile(join(framesDir, f));
    // NOTE: pass Blob with explicit mime — raw Buffer hits "Unsupported format" on Node 22
    const blob = new Blob([buf], { type: "image/png" });
    const person = await removeBackground(blob, { output: { format: "image/png" } });
    await writeFile(outP, Buffer.from(await person.arrayBuffer()));
    done++;
    console.log(`matted ${f} (${done}/${frames.length}, ${((Date.now() - t0) / 1000).toFixed(1)}s)`);
  }
} catch (e) {
  throw new Error(`imgly failed: ${e.message}\nFix: npm i @imgly/background-removal-node sharp`);
}
console.log(`masks: ${done} new, ${skipped} reused in ${masksDir}`);

// 3) previews: fixed-size green mp4 (no scale2ref wobble) + true-alpha webm (no green spill)
// masks are 1280x720 transparent PNGs — overlay at 0:0 so edges don't breathe per-frame
const greenOut = join(root, "outputs", "person-green.mp4");
r = spawnSync(FF, ["-y", "-hide_banner", "-loglevel", "error",
  "-framerate", "8", "-i", `${masksDir}/f-%03d.png`,
  "-f", "lavfi", "-i", "color=c=0x00FF00:s=1280x720:r=8",
  "-filter_complex", "[0]scale=1280:720:flags=lanczos,format=rgba[fg];[1][fg]overlay=0:0:format=yuv420:shortest=1,format=yuv420p",
  "-r", "8", "-c:v", "libx264", "-crf", "18", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-movflags", "+faststart", greenOut],
  { stdio: "inherit", shell: FF === "ffmpeg" });
if (r.status !== 0) throw new Error("green composite failed");
// true alpha: VP9 webm keeps transparency, use this for comp instead of green (15 does this)
const alphaOut = join(root, "outputs", "person-alpha.webm");
const ra = spawnSync(FF, ["-y", "-hide_banner", "-loglevel", "error",
  "-framerate", "8", "-i", `${masksDir}/f-%03d.png`,
  "-vf", "scale=1280:720:flags=lanczos,format=yuva420p",
  "-r", "8", "-c:v", "libvpx-vp9", "-b:v", "0", "-crf", "18", alphaOut],
  { stdio: "inherit", shell: FF === "ffmpeg" });
if (ra.status === 0) console.log("saved outputs/person-alpha.webm (true transparency — use for comp, no green spill)");
console.log("saved outputs/person-green.mp4 — if it still flashes, comp person-alpha.webm over bg with 15 instead");
console.log("For final (less flicker): pip install torch torchvision opencv-python robust-video-matting");
console.log("  python -m robust_video_matting demo --input-source ../outputs/demo-5s-720p.mp4 --output-type png_sequence --output-png-sequence ../outputs/rvm-alpha/f-%03d.png  (run from scripts/)");
