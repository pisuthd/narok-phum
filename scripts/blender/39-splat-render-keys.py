# 39 - render splat keyframes at 720p (args: frame numbers)
# Run: blender --background <splat.blend> --python blender/39-splat-render-keys.py -- 1091 1141 1241 1291
import bpy
import os
import sys
import time

argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
frames = [int(a) for a in argv] or [1191]
sc = bpy.context.scene
outdir = r"C:\projects\narok-phum\outputs\splat-keys"
os.makedirs(outdir, exist_ok=True)
sc.render.resolution_x = 1280
sc.render.resolution_y = 720
sc.render.resolution_percentage = 100
sc.render.image_settings.file_format = "PNG"
for f in frames:
    sc.frame_set(f)
    sc.render.filepath = os.path.join(outdir, "key-%d.png" % f)
    t0 = time.time()
    bpy.ops.render.render(write_still=True)
    print("KEY_DONE:", f, "SEC:", round(time.time() - t0, 1))
