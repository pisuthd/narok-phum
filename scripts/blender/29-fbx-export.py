"""29-fbx-export.py — camera + ground to FBX for AE/Nuke handoff (headless).
Run: blender --background <solve.blend> --python scripts/29-fbx-export.py -- <out.fbx>
Opens the 17b solve file, exports camera rig + ground stage. Teammates can finish
the comp outside Blender; tracking stays consistent.
"""
import bpy, sys, os

argv = sys.argv[sys.argv.index("--") + 1:]
outfbx = os.path.abspath(argv[0])
bpy.ops.export_scene.fbx(filepath=outfbx, use_selection=False, bake_anim=True,
                         bake_anim_simplify_factor=1.0)
print("saved", outfbx)
