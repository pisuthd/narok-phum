"""28-vse-assemble.py — headless VSE assembly: beats + crossfades + audio bed (Blender 5.3).
Run: blender --background --python scripts/28-vse-assemble.py -- <shot1.mp4,shot2.mp4,...> <audio.mp3|none> <out.mp4>
12-frame dissolves between beats. Audio strip allowed (audio tools are fine per rules).
"""
import bpy, sys, os

argv = sys.argv[sys.argv.index("--") + 1:]
shots = [os.path.abspath(s) for s in argv[0].split(",")]
audio = None if argv[1] == "none" else os.path.abspath(argv[1])
outmp4 = os.path.abspath(argv[2])

scene = bpy.context.scene
scene.render.resolution_x, scene.render.resolution_y = 1280, 720
scene.render.image_settings.file_format = "FFMPEG"
scene.render.ffmpeg.format = "MPEG4"
scene.render.ffmpeg.codec = "H264"
if not scene.sequence_editor:
    scene.sequence_editor_create()
se = scene.sequence_editor
start = 1
for i, sh in enumerate(shots):
    ch = 1
    s = se.sequences.new_movie(f"shot{i}", sh, ch, start)
    if i > 0:
        x = se.sequences.new_effect(f"x{i}", "GAMMA_CROSS", ch + 1, start - 6, seq1=se.sequences[f"shot{i-1}"], seq2=s)
        try:
            x.frame_final_duration = 12
        except Exception:
            pass
    start += max(1, s.frame_final_duration - (6 if i > 0 else 0))
if audio and os.path.exists(audio):
    se.sequences.new_sound("bed", audio, 3, 1)
scene.frame_start, scene.frame_end = 1, start
scene.render.filepath = outmp4
bpy.ops.render.render(animation=True)
print("saved", outmp4)
