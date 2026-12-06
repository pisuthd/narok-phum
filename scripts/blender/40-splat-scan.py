# 40 - splat timeline sharpness scan: render given frames at low res for blur comparison
# Run: blender --background <splat.blend> --python blender/40-splat-scan.py -- <pct> <f1> <f2> ...
import bpy
import os
import sys

argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
pct = int(argv[0])
frames = [int(a) for a in argv[1:]]
sc = bpy.context.scene
outdir = r"C:\projects\narok-phum\outputs\splat-scan"
os.makedirs(outdir, exist_ok=True)
sc.render.resolution_x = 1920
sc.render.resolution_y = 1080
sc.render.resolution_percentage = pct
sc.render.image_settings.file_format = "PNG"
for f in frames:
    sc.frame_set(f)
    sc.render.filepath = os.path.join(outdir, "scan-%d.png" % f)
    bpy.ops.render.render(write_still=True)
    print("SCAN_DONE:", f)
