"""23-plate-to-plane.py — FLUX plate on a 3D plane + solved push-in (headless).
Run: blender --background --python scripts/23-plate-to-plane.py -- <plate.png> <outdir> [frames=24]
True perspective move (not 2D zoom): plane 16x9 at y=0, camera dollies 8.0->7.2.
Renders PNG sequence + mp4 via bundled ffmpeg. Output feeds 27-comp.
"""
import bpy, sys, os, subprocess

argv = sys.argv[sys.argv.index("--") + 1:]
plate, outdir = os.path.abspath(argv[0]), os.path.abspath(argv[1])
n = int(argv[2]) if len(argv) > 2 else 24
os.makedirs(outdir, exist_ok=True)

bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete()
scene = bpy.context.scene
scene.render.resolution_x, scene.render.resolution_y = 1280, 720
scene.render.film_transparent = False
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGB"
try:
    scene.render.engine = "BLENDER_EEVEE_NEXT"
except Exception:
    scene.render.engine = "BLENDER_EEVEE"
scene.eevee.taa_render_samples = 16

bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 0, 3.6))
pl = bpy.context.active_object
pl.rotation_euler = (1.5708, 0, 0)  # stand vertical, normal faces camera (-Y)
pl.scale = (8.0, 4.5, 1)
mat = bpy.data.materials.new("Plate")
mat.use_nodes = True
# shadeless emission: plate visible regardless of lights (projection look-dev)
out = mat.node_tree.nodes["Material Output"]
bsdf = mat.node_tree.nodes["Principled BSDF"]
tex = mat.node_tree.nodes.new("ShaderNodeTexImage")
tex.image = bpy.data.images.load(plate)
try:
    tex.image.colorspace_settings.name = "sRGB"
except Exception:
    pass
mat.node_tree.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
try:
    # emission shadeless: full-bright plate, no lighting dependence
    emit = mat.node_tree.nodes.new("ShaderNodeEmission")
    mat.node_tree.links.new(tex.outputs["Color"], emit.inputs["Color"])
    mat.node_tree.links.new(emit.outputs["Emission"], out.inputs["Surface"])
except Exception:
    pass
try:
    bsdf.inputs["Roughness"].default_value = 1.0
except Exception:
    pass
pl.data.materials.append(mat)

world = bpy.context.scene.world
world.use_nodes = True
world.node_tree.nodes["Background"].inputs["Color"].default_value = (0, 0, 0, 1)

cam_data = bpy.data.cameras.new("DollyCam")
cam = bpy.data.objects.new("DollyCam", cam_data)
scene.collection.objects.link(cam)
scene.camera = cam
cam.location, cam.rotation_euler = (0, -8.0, 3.6), (1.5708, 0, 0)
cam.keyframe_insert(data_path="location", frame=1)
cam.location = (0, -7.2, 3.55)
cam.keyframe_insert(data_path="location", frame=n)
scene.frame_start, scene.frame_end = 1, n
try:
    for fc in cam.animation_data.action.fcurves:
        for kp in fc.keyframe_points:
            kp.interpolation = "BEZIER"
except AttributeError:
    pass  # Blender 5.x layered actions default to BEZIER already

sun = bpy.data.objects.new("Sun", bpy.data.lights.new("Sun", "SUN"))
sun.data.energy = 2.0
scene.collection.objects.link(sun)

scene.render.filepath = os.path.join(outdir, "w-")
bpy.ops.render.render(animation=True)


def find_ffmpeg():
    import shutil, glob
    cands = [os.environ.get("FFMPEG_PATH"), shutil.which("ffmpeg")]
    cands += glob.glob(os.path.expandvars(r"%LOCALAPPDATA%\Python\pythoncore-3.14-64\Lib\site-packages\imageio_ffmpeg\binaries\ffmpeg-*.exe"))
    for c in cands:
        if c and os.path.exists(c):
            return c
    return "ffmpeg"

FF = find_ffmpeg()
mp4 = os.path.join(os.path.dirname(outdir), os.path.basename(outdir.rstrip("/\\")) + ".mp4")
subprocess.run([FF, "-y", "-hide_banner", "-loglevel", "error", "-framerate", "8",
                "-i", os.path.join(outdir, "w-%04d.png"), "-r", "8", "-c:v", "libx264",
                "-crf", "18", "-pix_fmt", "yuv420p", mp4], check=True)
print("saved", mp4)
