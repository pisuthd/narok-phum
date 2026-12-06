// 15 — composite person cutout over AI background or solid color (no BFL cost)
// Inputs: outputs/masks/f-*.png (from 14, transparent PNGs) + bg image (from 02/04) or solid color
// Run: node 15-local-composite.js [bg.png|green|white] [fps=8]
// Outputs: outputs/film-test-5s.mp4 + outputs/film-frame.png (preview)
import { spawnSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { join, dirname, basename, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
function resolveInput(arg, fallback) {
  if (!arg) return fallback;
  if (arg === "green" || arg === "white") return arg;
  for (const c of [arg, resolve(process.cwd(), arg), join(root, arg), join(root, "outputs", basename(arg))]) {
    if (existsSync(c)) return c;
  }
  return arg;
}
const bgArg = resolveInput(process.argv[2], join(root, "outputs", "04-cast-alley-1k.png"));
const fps = Number(process.argv[3] ?? 8);
const masksPat = join(root, "outputs", "masks", "f-%03d.png");
const masksDir = join(root, "outputs", "masks");
if (!existsSync(masksDir) || readdirSync(masksDir).length === 0)
  throw new Error("no masks — run node 14-local-bgremove.js first");

let FF = process.env.FFMPEG_PATH ?? "ffmpeg";
try {
  const { createRequire } = await import("node:module");
  try {
    FF = createRequire(import.meta.url)("ffmpeg-static") ?? FF;
  } catch {}
} catch {}
if (FF === "ffmpeg") {
  const r = spawnSync("python", ["-c", "import imageio_ffmpeg; print(imageio_ffmpeg.get_ffmpeg_exe())"], { encoding: "utf8" });
  if (r.status === 0 && r.stdout.trim()) FF = r.stdout.trim();
}

const filmOut = join(root, "outputs", "film-test-5s.mp4");
let args;
if (bgArg === "green" || bgArg === "white") {
  const color = bgArg === "green" ? "0x00FF00" : "0xFFFFFF";
  args = ["-y", "-hide_banner", "-loglevel", "error", "-f", "lavfi", "-i", `color=c=${color}:s=1280x720:r=${fps}`,
    "-framerate", String(fps), "-i", masksPat, "-filter_complex", "[0][1]scale2ref[bg][fg];[bg][fg]overlay=format=auto:shortest=1",
    "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", "-shortest", filmOut];
} else {
  if (!existsSync(bgArg)) throw new Error(`bg missing: ${bgArg} — run 02/04 first or pass green|white`);
  args = ["-y", "-hide_banner", "-loglevel", "error", "-loop", "1", "-i", bgArg,
    "-framerate", String(fps), "-i", masksPat, "-filter_complex",
    "[0]scale=1280:720[bg];[1]scale=1280:720[fg];[bg][fg]overlay=format=auto:shortest=1",
    "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", "-shortest", filmOut];
}
let rr = spawnSync(FF, args, { stdio: "inherit", shell: FF === "ffmpeg" });
if (rr.status !== 0) throw new Error("composite failed");
console.log("saved", filmOut);
// preview frame
rr = spawnSync(FF, ["-y", "-hide_banner", "-loglevel", "error", "-i", filmOut, "-vframes", "1", "-q:v", "2", join(root, "outputs", "film-frame.png")], { stdio: "inherit", shell: FF === "ffmpeg" });
console.log("saved outputs/film-frame.png — check edges/reflections, then re-run 14 full-res or 09 Track-A");
