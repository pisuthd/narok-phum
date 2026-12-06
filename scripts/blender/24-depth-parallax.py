"""24-depth-parallax.py — luminance-displaced plate mesh + lateral move (headless test).
Run: blender --background --python scripts/24-depth-parallax.py -- <plate.png> <outdir> [frames=24]
Bright areas push forward (clouds/embers), dark recede. Stand-in for MiDaS depth;
swap `depth` with a MiDaS map for the final. Renders sequence + mp4.
"""
import bpy, sys, os, subprocess

argv = sys.argv[sys.argv.index("--") + 1:]
plate, outdir = os.path.abspath(argv[0]), os.path.abspath(argv[1])
n = int(argv[2]) if len(argv) > 2 else 24
os.makedirs(outdir, exist_ok=True)

# luminance depth grid from the plate (no PIL/numpy — Blender's python is bare)
GX, GY = 96, 54
tmp_img = bpy.data.images.load(plate)
tmp_img.scale(GX, GY)
px = list(tmp_img.pixels)  # RGBA floats
depth = [[0.0] * GX for _ in range(GY)]
for y in range(GY):
    for x in range(GX):
        i = ((GY - 1 - y) * GX + x) * 4
        depth[y][x] = (0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2])
bpy.data.images.remove(tmp_img)

bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete()
scene = bpy.context.scene
scene.render.resolution_x, scene.render.resolution_y = 1280, 720
scene.render.image_settings.file_format = "PNG"
try:
    scene.render.engine = "BLENDER_EEVEE_NEXT"
except Exception:
    scene.render.engine = "BLENDER_EEVEE"
scene.eevee.taa_render_samples = 16

bpy.ops.mesh.primitive_grid_add(x_subdivisions=95, y_subdivisions=53, size=16, location=(0, 0, 3.6))
mesh = bpy.context.active_object
mat = bpy.data.materials.new("DepthPlate")
mat.use_nodes = True
tex = mat.node_tree.nodes.new("ShaderNodeTexImage")
tex.image = bpy.data.images.load(plate)
mat.node_tree.links.new(tex.outputs["Color"], mat.node_tree.nodes["Principled BSDF"].inputs["Base Color"])
mesh.data.materials.append(mat)
# displace along local z by depth (bright forward up to 0.9)
verts = mesh.data.vertices
for i, v in enumerate(verts):
    gx = min(95, max(0, int((v.co.x / 16 + 0.5) * 95)))
    gy = min(52, max(0, int((v.co.y / 16 + 0.5) * 52)))
    v.co.z += depth[52 - gy][gx] * 0.9

cam_data = bpy.data.cameras.new("LatCam")
cam = bpy.data.objects.new("LatCam", cam_data)
scene.collection.objects.link(cam)
scene.camera = cam
cam.location, cam.rotation_euler = (-0.9, -8.0, 3.7), (1.5708, 0, 0)
cam.keyframe_insert(data_path="location", frame=1)
cam.location = (0.9, -8.0, 3.7)
cam.keyframe_insert(data_path="location", frame=n)
scene.frame_start, scene.frame_end = 1, n
sun = bpy.data.objects.new("Sun", bpy.data.lights.new("Sun", "SUN"))
sun.data.energy = 2.0
scene.collection.objects.link(sun)

scene.render.filepath = os.path.join(outdir, "d-")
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
                "-i", os.path.join(outdir, "d-%04d.png"), "-r", "8", "-c:v", "libx264",
                "-crf", "18", "-pix_fmt", "yuv420p", mp4], check=True)
print("saved", mp4)
