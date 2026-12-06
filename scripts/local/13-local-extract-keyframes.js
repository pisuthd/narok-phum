// 13 — extract keyframes + naive person crops for 04 multi-ref (no BFL cost)
// Outputs: thumb.jpg, key-0s/3s/7s.jpg, man-crop.png, woman-crop.png (center heuristics — recrop by hand for best identity)
// Run: node 13-local-extract-keyframes.js
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
mkdirSync(join(root, "outputs"), { recursive: true });
const src = join(root, "demo-clip.MP4");
const clip5 = join(root, "outputs", "demo-5s-720p.mp4");
const srcFile = existsSync(clip5) ? clip5 : src;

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

const shot = (ss, out) => {
  const r = spawnSync(FF, ["-y", "-hide_banner", "-loglevel", "error", "-ss", String(ss), "-i", srcFile, "-vframes", "1", "-q:v", "2", out], { stdio: "inherit", shell: FF === "ffmpeg" });
  if (r.status !== 0) throw new Error(`frame @${ss}s failed`);
  console.log("saved", out);
};
// full frames for prompts / thumbs
shot(1, join(root, "outputs", "thumb.jpg"));
shot(0.5, join(root, "outputs", "key-0s.jpg"));
shot(3, join(root, "outputs", "key-3s.jpg"));
// naive crops: left-half ~= capped man @1s, right-half ~= blonde woman — replace with tight crops for 04
const crop = (w, h, x, y, inp, outp) => {
  const r = spawnSync(FF, ["-y", "-hide_banner", "-loglevel", "error", "-i", inp, "-vf", `crop=${w}:${h}:${x}:${y}`, outp], { stdio: "inherit", shell: FF === "ffmpeg" });
  if (r.status !== 0) throw new Error("crop failed");
  console.log("saved", outp, "(recrop tighter by hand for best identity)");
};
crop("iw/2", "ih", 0, 0, join(root, "outputs", "thumb.jpg"), join(root, "outputs", "man-crop.png"));
crop("iw/2", "ih", "iw/2", 0, join(root, "outputs", "thumb.jpg"), join(root, "outputs", "woman-crop.png"));
console.log("done — check outputs/*.jpg, tighten crops, then run 03/04");
