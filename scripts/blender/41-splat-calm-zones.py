# 41 - calmest 200f window inside given sharp zones (args: start end pairs)
# Run: blender --background <splat.blend> --python blender/41-splat-calm-zones.py -- 150 350 600 800 900 1100
import bpy
import sys

argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
nums = [int(a) for a in argv]
zones = list(zip(nums[::2], nums[1::2]))
sc = bpy.context.scene
cam = bpy.data.objects["matchmove_cam"]
locs = []
for f in range(1, sc.frame_end + 1, 2):
    sc.frame_set(f)
    bpy.context.view_layer.update()
    locs.append((f, cam.matrix_world.translation.copy()))
seg = {}
for i in range(1, len(locs)):
    seg[locs[i][0]] = (locs[i][1] - locs[i - 1][1]).length
for zs, ze in zones:
    idx = [i for i, (f, _) in enumerate(locs) if zs <= f <= ze]
    cands = []
    # 200-frame window = 100 samples at step 2
    for k in range(0, max(1, len(idx) - 100), 5):
        window = idx[k : k + 100]
        dists = [(locs[j][1] - locs[j - 1][1]).length for j in window if j > 0]
        cands.append((sum(dists) / len(dists), locs[window[0]][0], locs[window[-1]][0]))
    a, s, e = min(cands, key=lambda t: t[0])
    print("ZONE_BEST: %d-%d avg=%f start=%d end=%d" % (zs, ze, a, s, e))
