// 20 — comp TEST: actor masks + FLUX heaven/hell plates + contact shadow + gentle dolly
// Uses: outputs/masks/f-*.png, outputs/plate-heaven.png, outputs/plate-hell.png
// NOTE: tracked camera-motion.json is too noisy on checkerboard (RANSAC inl<20), so test
// applies a gentle 1.00->1.05 dolly matched by eye. Blender planar solve (17b) for final.
// Run: node 20-comp-actor-world-test.js
// Outputs: outputs/comp-heaven-5s.mp4, outputs/comp-hell-5s.mp4, + preview frames
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const out = (n) => join(root, "outputs", n);
for (const p of ["plate-heaven.png", "plate-hell.png"]) {
  if (!existsSync(out(p))) throw new Error(`missing outputs/${p}`);
}
import sharp from "sharp";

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

const masks = readdirSync(out("masks")).filter((f) => f.endsWith(".png")).sort();
console.log(`${masks.length} masks`);

// soft contact shadow sprite (once): black ellipse blurred
const shadowBuf = await sharp({
  create: { width: 1280, height: 720, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
})
  .composite([{
    input: Buffer.from(`<svg width="1280" height="720"><ellipse cx="640" cy="655" rx="250" ry="26" fill="black" fill-opacity="0.42"/></svg>`),
    top: 0, left: 0,
  }])
  .blur(9)
  .png()
  .toBuffer();

async function compOne(plateName, tag) {
  const dir = out(`comp-${tag}`);
  mkdirSync(dir, { recursive: true });
  const plate = sharp(out(plateName));
  const meta = await sharp(out(plateName)).metadata();
  console.log(`${tag}: plate ${meta.width}x${meta.height}`);
  let i = 0;
  for (const f of masks) {
    // gentle dolly: zoom 1.00 -> 1.05 across clip (stand-in for tracked dolly)
    const z = 1 + (0.05 * i) / Math.max(1, masks.length - 1);
    const cw = Math.round(1280 * z), ch = Math.round(720 * z);
    const bg = await sharp(out(plateName)).resize(cw, ch, { fit: "cover" })
      .extract({ left: Math.round((cw - 1280) / 2), top: Math.round((ch - 720) / 2), width: 1280, height: 720 })
      .png().toBuffer();
    await sharp(bg)
      .composite([
        { input: shadowBuf, top: 0, left: 0 },
        { input: out(`masks/${f}`), top: 0, left: 0 },
      ])
      .png()
      .toFile(join(dir, f));
    i++;
  }
  const mp4 = out(`comp-${tag}-5s.mp4`);
  const r = spawnSync(FF, ["-y", "-hide_banner", "-loglevel", "error", "-framerate", "8",
    "-i", join(dir, "f-%03d.png"), "-r", "8", "-c:v", "libx264", "-crf", "18",
    "-pix_fmt", "yuv420p", "-movflags", "+faststart", mp4],
    { stdio: "inherit", shell: FF === "ffmpeg" });
  if (r.status !== 0) throw new Error(`encode ${tag} failed`);
  console.log(`saved ${mp4}`);
  // preview frame (middle)
  const mid = masks[Math.floor(masks.length / 2)];
  await sharp(join(dir, mid)).jpeg({ quality: 88 }).toFile(out(`comp-${tag}-frame.jpg`));
  console.log(`saved outputs/comp-${tag}-frame.jpg`);
}

await compOne("plate-heaven.png", "heaven");
await compOne("plate-hell.png", "hell");
console.log("done — compare comp-heaven-frame.jpg vs comp-hell-frame.jpg for halo/float, then 09 Track-A");
