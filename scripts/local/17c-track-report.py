"""17c-track-report.py — tracking quality report for the submission workflow note.
Run: python scripts/17c-track-report.py [motion.json]
Prints: frames, drift, per-frame stats, inlier health, verdict (test vs final).
"""
import json, sys, os

root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
mp = sys.argv[1] if len(sys.argv) > 1 else os.path.join(root, "outputs", "camera-motion.json")
m = json.load(open(mp))
ms = m["motions"]
dxs = [abs(x["dx"]) for x in ms]
inls = [x.get("inliers", -1) for x in ms]
print(f"clip: {m['clip']}  {m['w']}x{m['h']} @{m['fps']}fps  frames={m['n']}")
print(f"end cum: dx={ms[-1]['cum_dx']:+.0f}px dy={ms[-1]['cum_dy']:+.0f}px")
print(f"mean |dx|={sum(dxs)/len(dxs):.1f}px max={max(dxs):.1f}px")
if inls[0] >= 0:
    print(f"inliers: mean={sum(inls)/len(inls):.0f} min={min(inls)} (healthy final needs mean>60, min>25)")
print("method:", m.get("note", ""))
if max(dxs) > 20 or (inls[0] >= 0 and sum(inls) / len(inls) < 40):
    print("VERDICT: test-grade only — checkerboard aliasing + walkers contaminate.")
    print("Use 23/25 with gentle-dolly stand-in for look-dev; run Blender planar refine for final.")
else:
    print("VERDICT: clean solve — safe to drive 23/25 directly.")
