"""17b-blender-solve.py — headless camera import + ground stage (Blender 5.3, no GUI).
Run: blender --background --python scripts/17b-blender-solve.py -- <clip> <motion.json> <out.blend> <solve.json>
Takes the OpenCV path from 17-track.py, builds a camera rig + ground plane in
Blender, saves .blend, exports per-frame camera + focal for 23/25/29.
Full bundle-adjustment refine comes later; this rig already drives parallax comps.
"""
import bpy, sys, json, os

argv = sys.argv[sys.argv.index("--") + 1:]
clip, motion_path, out_blend, solve_path = argv[0], argv[1], argv[2], argv[3]
motion = json.load(open(motion_path))
W, H, FPS = motion["w"], motion["h"], motion.get("fps", 8.0)

# clean scene
bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete()
scene = bpy.context.scene
scene.render.resolution_x, scene.render.resolution_y = W, H
scene.render.film_transparent = True

# camera rig: base dolly from cumulative path (scaled to scene units)
cam_data = bpy.data.cameras.new("TrackedCam")
cam = bpy.data.objects.new("TrackedCam", cam_data)
scene.collection.objects.link(cam)
scene.camera = cam
cam_data.lens = 50.0
cam_data.sensor_width = 36.0
ms = motion["motions"]
S = 0.01  # px -> scene units
for i, m in enumerate([{"cum_dx": 0, "cum_dy": 0}] + [{"cum_dx": x["cum_dx"], "cum_dy": x["cum_dy"]} for x in ms]):
    f = i + 1
    cam.location = (-m["cum_dx"] * S, -8.0, m["cum_dy"] * S + 1.6)
    cam.keyframe_insert(data_path="location", frame=f)
scene.frame_start, scene.frame_end = 1, len(ms) + 1

# ground plane (shadow catcher stage for 25, world floor ref for 23)
bpy.ops.mesh.primitive_plane_add(size=30, location=(0, 0, 0))
ground = bpy.context.active_object
ground.name = "GroundStage"

# sun for coherent direction with FLUX plates (tune per plate)
sun = bpy.data.objects.new("Sun", bpy.data.lights.new("Sun", "SUN"))
sun.data.energy = 3.0
sun.rotation_euler = (0.9, 0.2, 0.5)
scene.collection.objects.link(sun)

os.makedirs(os.path.dirname(os.path.abspath(out_blend)), exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(out_blend))
solve = {"w": W, "h": H, "fps": FPS, "lens": 50.0, "sensor_width": 36.0,
         "unit_scale_px": S, "frames": len(ms) + 1, "blend": os.path.abspath(out_blend),
         "note": "test rig from OpenCV path; refine with bundle adjust for final"}
json.dump(solve, open(solve_path, "w"), indent=1)
print("saved", out_blend, solve_path)
