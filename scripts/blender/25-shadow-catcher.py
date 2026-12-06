"""25-shadow-catcher.py — actor-centroid-driven soft shadow pass (headless).
Run: blender --background --python scripts/25-shadow-catcher.py -- <masksdir> <outdir> [frames=24]
Reads each mask alpha, finds actor centroid/width, drives a blurred dark ellipse
mesh on the ground plane, renders shadow-only pass. Composite with Multiply in 27.
Replaces the fixed sticker oval in 20 (follows the walk instead).
"""
import bpy, sys, os, subprocess
import glob

argv = sys.argv[sys.argv.index("--") + 1:]
masksdir, outdir = os.path.abspath(argv[0]), os.path.abspath(argv[1])
n = int(argv[2]) if len(argv) > 2 else 24
os.makedirs(outdir, exist_ok=True)
files = sorted(glob.glob(os.path.join(masksdir, "f-*.png")))[:n]


def alpha_stats(fn):
    """Actor centroid x + width fraction from PNG alpha (Blender image pixels, no PIL)."""
    img = bpy.data.images.load(fn)
    w, h = img.size
    px = list(img.pixels)
    xs = [x for x in range(w) if any(px[((h - 1 - y) * w + x) * 4 + 3] > 0.05 for y in range(0, h, 4))]
    cols = set()
    for x in range(0, w, 2):
        for y in range(0, h, 4):
            if px[((h - 1 - y) * w + x) * 4 + 3] > 0.05:
                cols.add(x)
                break
    bpy.data.images.remove(img)
    if not cols:
        return 0.5, 0.25
    return (min(cols) + max(cols)) / 2 / w, (max(cols) - min(cols)) / w

bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete()
scene = bpy.context.scene
scene.render.resolution_x, scene.render.resolution_y = 1280, 720
scene.render.film_transparent = True
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGBA"
try:
    scene.render.engine = "BLENDER_EEVEE_NEXT"
except Exception:
    scene.render.engine = "BLENDER_EEVEE"
scene.eevee.taa_render_samples = 16

bpy.ops.mesh.primitive_plane_add(size=30, location=(0, 0, 0))
ground = bpy.context.active_object
gmat = bpy.data.materials.new("ShadowCatcher")
gmat.use_nodes = True
gmat.blend_method = "BLEND"
try:
    gmat.node_tree.nodes["Principled BSDF"].inputs["Alpha"].default_value = 0.0
except Exception:
    pass
ground.data.materials.append(gmat)

bpy.ops.mesh.primitive_plane_add(size=2, location=(0, 0, 0.01))
blob = bpy.context.active_object
bmat = bpy.data.materials.new("Blob")
bmat.use_nodes = True
bmat.blend_method = "BLEND"
nt = bmat.node_tree
bsdf = nt.nodes["Principled BSDF"]
bsdf.inputs["Base Color"].default_value = (0, 0, 0, 1)
# baked soft sprite (outputs/shadow-sprite.png) as alpha — deterministic, no shader guesswork
spr = bpy.data.images.load(os.path.join(os.path.dirname(masksdir), "shadow-sprite.png"))
tex = nt.nodes.new("ShaderNodeTexImage")
tex.image = spr
try:
    tex.image.colorspace_settings.name = "Non-Color"
except Exception:
    pass
try:
    nt.links.new(tex.outputs["Alpha"] if "Alpha" in tex.outputs else tex.outputs["Color"],
                 bsdf.inputs["Alpha"])
except Exception:
    pass
blob.data.materials.append(bmat)

sun = bpy.data.objects.new("Sun", bpy.data.lights.new("Sun", "SUN"))
sun.data.energy = 3.0
sun.rotation_euler = (0.9, 0.2, 0.5)
scene.collection.objects.link(sun)
cam_data = bpy.data.cameras.new("TopCam")
cam = bpy.data.objects.new("TopCam", cam_data)
scene.collection.objects.link(cam)
scene.camera = cam
cam.location, cam.rotation_euler = (0, -0.5, 12), (0, 0, 0)

for i, fn in enumerate(files):
    cx, wfrac = alpha_stats(fn)
    blob.location.x = (cx - 0.5) * 12.0
    blob.scale = (max(0.6, wfrac * 9.0), max(0.25, wfrac * 3.2), 1)
    blob.keyframe_insert(data_path="location", frame=i + 1)
    blob.keyframe_insert(data_path="scale", frame=i + 1)
scene.frame_start, scene.frame_end = 1, len(files)
scene.render.filepath = os.path.join(outdir, "s-")
bpy.ops.render.render(animation=True)
print("saved shadow pass to", outdir)
