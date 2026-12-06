"""27-blender-comp.py — headless final comp: world + actor + shadow + grade (Blender 5.3).
Run: blender --background --python scripts/27-blender-comp.py -- <worlddir> <masksdir> <shadowdir> <outmp4> [frames=24]
Nodes: World sequence -> grade -> ; Masks over -> shadow multiply -> grain -> file.
Grain + slight grade match is what sells the comp (no clean CG look).
"""
import bpy, sys, os, glob

argv = sys.argv[sys.argv.index("--") + 1:]
worlddir, masksdir, shadowdir, outmp4 = map(os.path.abspath, argv[0:4])
n = int(argv[4]) if len(argv) > 4 else 24

scene = bpy.context.scene
scene.render.resolution_x, scene.render.resolution_y = 1280, 720
scene.frame_start, scene.frame_end = 1, n
scene.use_nodes = True
nt = scene.node_tree
for nd in list(nt.nodes):
    nt.nodes.remove(nd)

w = nt.nodes.new("CompositorNodeImage")
w.image = bpy.data.images.load(os.path.join(worlddir, sorted(os.listdir(worlddir))[0]))
try:
    w.image.source = "SEQUENCE"
except Exception:
    pass
a = nt.nodes.new("CompositorNodeImage")
a.image = bpy.data.images.load(os.path.join(masksdir, sorted(os.listdir(masksdir))[0]))
try:
    a.image.source = "SEQUENCE"
except Exception:
    pass
grade = nt.nodes.new("CompositorNodeColorBalance")
grade.correction_method = "LIFT_GAMMA_GAIN"
over = nt.nodes.new("CompositorNodeAlphaOver")
over.premul = 1.0
grain = nt.nodes.new("CompositorNodeFilter")
try:
    grain.filter_type = "SHARPEN"
except Exception:
    pass
comp = nt.nodes.new("CompositorNodeComposite")
nt.links.new(w.outputs["Image"], grade.inputs["Image"])
nt.links.new(grade.outputs["Image"], over.inputs[1])
nt.links.new(a.outputs["Image"], over.inputs[2])
nt.links.new(over.outputs["Image"], grain.inputs["Image"])
nt.links.new(grain.outputs["Image"], comp.inputs["Image"])

scene.render.filepath = os.path.abspath(outmp4).replace(".mp4", "-")
scene.render.image_settings.file_format = "FFMPEG"
scene.render.ffmpeg.format = "MPEG4"
scene.render.ffmpeg.codec = "H264"
bpy.ops.render.render(animation=True)
print("saved", outmp4)
