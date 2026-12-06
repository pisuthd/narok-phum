"""26-blockout-render.py — grey-box previz for FLUX restyle (headless).
Run: blender --background --python scripts/26-blockout-render.py -- <outdir> [frames=40]
Two actor stand-ins + pillar row, one camera overtake. Render -> blockout.mp4.
Feed to FLUX video-edit: 'Render this previz chase as ... Same weave lines, same
speeds, same camera overtake.' (the docs' blockout pattern — cheapest art direction).
"""
import bpy, sys, os, subprocess

argv = sys.argv[sys.argv.index("--") + 1:]
outdir = os.path.abspath(argv[0])
n = int(argv[1]) if len(argv) > 1 else 40
os.makedirs(outdir, exist_ok=True)

bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete()
scene = bpy.context.scene
scene.render.resolution_x, scene.render.resolution_y = 1280, 720
scene.render.image_settings.file_format = "PNG"
try:
    scene.render.engine = "BLENDER_EEVEE_NEXT"
except Exception:
    scene.render.engine = "BLENDER_EEVEE"
scene.eevee.taa_render_samples = 8

gray = bpy.data.materials.new("Gray")
gray.use_nodes = True

def box(name, loc, scale):
    bpy.ops.mesh.primitive_cube_add(location=loc)
    o = bpy.context.active_object
    o.name = name
    o.scale = scale
    o.data.materials.append(gray)
    return o

a1 = box("Actor1", (-1.2, 0, 1.0), (0.35, 0.35, 1.0))
a2 = box("Actor2", (1.2, 0, 1.0), (0.35, 0.35, 1.0))
for i, x in enumerate([-6, -2, 2, 6]):
    box(f"Pillar{i}", (x, 6, 2.0), (0.5, 0.5, 2.0))

bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0, 0))

# weave: actors slalom past pillars along +y
for f in (1, n):
    t = (f - 1) / max(1, n - 1)
    a1.location = (-1.2 + 2.4 * t, -8 + 16 * t, 1.0)
    a2.location = (1.2 - 2.4 * t, -8 + 16 * t, 1.0)
    for o in (a1, a2):
        o.keyframe_insert(data_path="location", frame=f)

cam_data = bpy.data.cameras.new("ChaseCam")
cam = bpy.data.objects.new("ChaseCam", cam_data)
scene.collection.objects.link(cam)
scene.camera = cam
# aim with a TrackTo constraint (robust, no euler math): look at scene center
bpy.ops.object.empty_add(location=(0, 0, 1.5))
tgt = bpy.context.active_object
tgt.name = "AimTarget"
tgt.location = (0, -2, 1.5)
tgt.keyframe_insert(data_path="location", frame=1)
tgt.location = (0, 10, 1.5)
tgt.keyframe_insert(data_path="location", frame=n)  # lead the actors so the camera never looks back
trk = cam.constraints.new("TRACK_TO")
trk.target = tgt
trk.track_axis = "TRACK_NEGATIVE_Z"
trk.up_axis = "UP_Y"
cam.location = (9, -20, 8)
cam.keyframe_insert(data_path="location", frame=1)
cam.location = (9, 6, 5)
cam.keyframe_insert(data_path="location", frame=n)
scene.frame_start, scene.frame_end = 1, n
sun = bpy.data.objects.new("Sun", bpy.data.lights.new("Sun", "SUN"))
sun.data.energy = 3.0
scene.collection.objects.link(sun)

scene.render.filepath = os.path.join(outdir, "b-")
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
mp4 = os.path.join(os.path.dirname(outdir), "blockout.mp4")
subprocess.run([FF, "-y", "-hide_banner", "-loglevel", "error", "-framerate", "8",
                "-i", os.path.join(outdir, "b-%04d.png"), "-r", "8", "-c:v", "libx264",
                "-crf", "20", "-pix_fmt", "yuv420p", mp4], check=True)
print("saved", mp4)
