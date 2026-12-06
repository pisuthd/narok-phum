// 12 — inspect + trim demo clip to cheap 5s 720p test file (no BFL cost)
// Resolves ffmpeg via: FFMPEG_PATH > ffmpeg-static (npm i ffmpeg-static) > PATH > python imageio-ffmpeg
// Run: node 12-local-inspect-trim.js [seconds=5]
import { spawnSync } from "node:child_process";
import { existsSync, statSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
mkdirSync(join(root, "outputs"), { recursive: true });
const src = join(root, "demo-clip.MP4");
if (!existsSync(src)) throw new Error(`missing ${src}`);
const secs = Number(process.argv[2] ?? 5);

let FF = process.env.FFMPEG_PATH ?? "ffmpeg";
try {
  const { createRequire } = await import("node:module");
  try {
    FF = createRequire(import.meta.url)("ffmpeg-static") ?? FF;
  } catch {}
} catch {}
if ((FF === "ffmpeg" || !existsSync(FF)) && !process.env.FFMPEG_PATH) {
  const r = spawnSync("python", ["-c", "import imageio_ffmpeg; print(imageio_ffmpeg.get_ffmpeg_exe())"], { encoding: "utf8" });
  if (r.status === 0 && r.stdout.trim() && existsSync(r.stdout.trim())) FF = r.stdout.trim();
}
console.log("ffmpeg:", FF);
console.log("src:", src, `${(statSync(src).size / 1e6).toFixed(1)} MB`);

const out5 = join(root, "outputs", "demo-5s-720p.mp4");
const args = ["-y", "-hide_banner", "-loglevel", "error", "-ss", "0", "-i", src, "-t", String(secs),
  "-vf", "scale=1280:-2", "-c:v", "libx264", "-crf", "20", "-preset", "veryfast", "-an", out5];
console.log("run: ffmpeg -ss 0 -t", secs, "-vf scale=1280:-2 ...");
const r = spawnSync(FF, args, { stdio: "inherit", shell: FF === "ffmpeg" });
if (r.status !== 0) throw new Error("ffmpeg trim failed — install ffmpeg or run: npm i ffmpeg-static");
console.log("saved", out5, `${(statSync(out5).size / 1e6).toFixed(2)} MB — use for 07/09/10`);
