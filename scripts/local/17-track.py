"""17-track.py — feature-based masked camera track (test-grade, 5s at 8fps).
Shi-Tomasi corners on BACKGROUND only (imgly alpha excluded) + LK flow +
RANSAC affine. Repeating checkerboard + walkers defeated ECC; RANSAC keeps bg.
Usage: python 17-track.py <clip.mp4> <motion.json> <preview.mp4>
"""
import sys, json, subprocess, os
import numpy as np

try:
    import cv2
except ImportError:
    sys.exit("pip install opencv-python numpy")

import imageio_ffmpeg

clip, motion_path, preview_path = sys.argv[1], sys.argv[2], sys.argv[3]
root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
frames_dir = os.path.join(root, "outputs", "frames")
masks_dir = os.path.join(root, "outputs", "masks")
FPS = 8.0

fnames = sorted(f for f in os.listdir(frames_dir) if f.endswith(".png"))
assert len(fnames) >= 8, "need outputs/frames/f-*.png — run 14 first"
Grays = [cv2.imread(os.path.join(frames_dir, f), cv2.IMREAD_GRAYSCALE) for f in fnames]
H, W = Grays[0].shape

def bg_mask(fn):
    mp = os.path.join(masks_dir, fn)
    m = cv2.imread(mp, cv2.IMREAD_UNCHANGED)
    if m is not None and len(m.shape) == 3 and m.shape[2] == 4:
        bg = ((m[:, :, 3] < 16).astype(np.uint8)) * 255
        bg = cv2.erode(bg, np.ones((21, 21), np.uint8))
        if int((bg > 0).sum()) > W * H * 0.15:
            return bg
    fb = np.zeros((H, W), np.uint8)
    fb[0:int(H * 0.35), :] = 255
    return fb

motions, cumx, cumy = [], 0.0, 0.0
prev = Grays[0]
stabs = [cv2.imread(os.path.join(frames_dir, fnames[0]))]
for j in range(1, len(Grays)):
    cur = Grays[j]
    m = bg_mask(fnames[j - 1])
    pts = cv2.goodFeaturesToTrack(prev, maxCorners=600, qualityLevel=0.01,
                                  minDistance=12, mask=m)
    dx = dy = 0.0
    inl = 0
    if pts is not None and len(pts) >= 12:
        nxt, st, _ = cv2.calcOpticalFlowPyrLK(prev, cur, pts, None,
                                              winSize=(31, 31), maxLevel=3,
                                              criteria=(cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 30, 0.01))
        ok = st.reshape(-1).astype(bool)
        p0, p1 = pts[ok].reshape(-1, 2), nxt[ok].reshape(-1, 2)
        if len(p0) >= 12:
            A, inliers = cv2.estimateAffinePartial2D(p0, p1, method=cv2.RANSAC,
                                                    ransacReprojThreshold=4.0, confidence=0.99)
            if A is not None:
                inl = int(inliers.sum())
                if inl >= 10:
                    dx, dy = float(A[0, 2]), float(A[1, 2])
    dx = max(-25, min(25, dx))
    dy = max(-25, min(25, dy))
    cumx += dx
    cumy += dy
    motions.append({"f": j, "dx": dx, "dy": dy, "cum_dx": cumx, "cum_dy": cumy, "inliers": inl})
    prev = cur
    fr = cv2.imread(os.path.join(frames_dir, fnames[j]))
    M = np.float32([[1, 0, -cumx], [0, 1, -cumy]])
    stabs.append(cv2.warpAffine(fr, M, (W, H), borderMode=cv2.BORDER_REPLICATE))
    print(f"track {j}/{len(Grays)-1} dx={dx:+.1f} dy={dy:+.1f} inl={inl} cum=({cumx:+.0f},{cumy:+.0f})")

with open(motion_path, "w") as f:
    json.dump({"clip": clip, "w": W, "h": H, "fps": FPS, "n": len(Grays),
               "note": "LK+RANSAC affine on bg-only corners @8fps",
               "motions": motions}, f, indent=1)
print(f"track ok: end cum ({cumx:+.0f},{cumy:+.0f}) -> {motion_path}")

FF = imageio_ffmpeg.get_ffmpeg_exe()
fourcc = cv2.VideoWriter_fourcc(*"mp4v")
tmp = preview_path + ".tmp.mp4"
vw = cv2.VideoWriter(tmp, fourcc, FPS, (W * 2, H))
for fn, st in zip(fnames, stabs):
    vw.write(np.hstack([cv2.imread(os.path.join(frames_dir, fn)), st]))
vw.release()
subprocess.run([FF, "-y", "-hide_banner", "-loglevel", "error", "-i", tmp,
                "-c:v", "libx264", "-crf", "20", "-pix_fmt", "yuv420p", preview_path], check=True)
print("preview:", preview_path, "(left=original, right=camera move removed)")
