# 38 - splat opening probe: scan matchmove_cam speed, render one 720p timing frame
# Assumes blend already open: blender --background <splat.blend> --python 38-splat-opening-probe.py
# Run (from scripts/): blender --background <splat.blend> --python blender/38-splat-opening-probe.py
import bpy
import os
import time

sc = bpy.context.scene
cam = bpy.data.objects["matchmove_cam"]
outdir = os.path.join(os.path.dirname(bpy.data.filepath) if False else r"C:\projects\narok-phum\outputs", "splat-keys")
os.makedirs(outdir, exist_ok=True)

# 1. speed scan every 5 frames: slowest 200-frame window = calmest opening
step = 5
locs = []
for f in range(sc.frame_start, sc.frame_end + 1, step):
    sc.frame_set(f)
    bpy.context.view_layer.update()
    v = cam.matrix_world.translation.copy()
    locs.append((f, v))
segs = []
for i in range(1, len(locs)):
    dist = (locs[i][1] - locs[i - 1][1]).length
    segs.append((dist, locs[i][0]))
W = 200 // step  # samples per 200-frame window
best = sorted(
    ((sum(d for d, _ in segs[i : i + W]) / W, segs[i][1] - step, segs[i][1] - step + 200) for i in range(len(segs) - W)),
    key=lambda t: t[0],
)[:3]
print("CALM_WINDOWS_avgDistPer5f_start_end:", [(round(a, 4), s, e) for a, s, e in best])
mid = (best[0][1] + best[0][2]) // 2

# 2. one 720p timing frame at window middle
sc.frame_set(mid)
sc.render.resolution_x = 1280
sc.render.resolution_y = 720
sc.render.resolution_percentage = 100
sc.render.image_settings.file_format = "PNG"
sc.render.filepath = os.path.join(outdir, "probe-%d.png" % mid)
t0 = time.time()
bpy.ops.render.render(write_still=True)
print("PROBE_FRAME:", mid, "RENDER_SEC:", round(time.time() - t0, 1))
