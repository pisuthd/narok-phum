# THE LAST LIGHT — storyboard (as built: scripts 3–10)

Dark fantasy / emotional drama. A mother vanished inside a mysterious palace.
Her grown son searches its rooms with a lantern, prepares a ritual to bring her
back, and follows her down as the palace collapses into a burning underworld.
Mystery over exposition — nothing is fully explained.

**Cast (identity-locked, same refs throughout):**
- Mother — blonde wavy hair, dark green velvet dress, barefoot (`woman-crop`, `woman-face`).
  As witch-portrait (drained oil) and as childhood memory (daylight profiles). Face never shown in hell.
- Grown son — capped, early-1800s steward's dress, lantern (`man-crop-2-256`, `halt`).
- Childhood son — small boy, dark cap, soft profile only (unlocked face stays hidden by angle).
- Rule: exactly two people max per frame (one in solo beats), cold gloom + warm lantern key.

**Method:** stills → i2v storyboards (draft first, `draft: true`, HD). v2v only as
continuation from an approved ending (`1hall` ← 1door-lastframe, `1stop`, `2take`,
`4low-new`, `7gate`, `8fall`). t2v only where no face is at stake (`0a`, `4over-new`).
Review every draft (`35-review-scorecard`); enhance keepers (`08`); upscale at end (`11`).

---

## Beat 0 — Hook: the run (scripts 3/4, ~10–15s)

Solo son runs through dark forest, stops, listens.

| Clip | Script | Mode | Dur | Status |
|---|---|---|---|---|
| 0a shoes chase | `4-scene1-video.js` | t2v, no pins | 5s | done |
| 0b pullback | `4-scene1-video.js` | v2v from 0a | 5s | done |
| 0c halt | `4-scene1-video.js` | i2v, halt still | 5s | done, optional in cut |

Stills: `run1 run2 listen halt` (script 3, face-forward pins).

## Beat 1 — The palace (scripts 5/6, ~17–27s, trims in assembly)

Statue antechamber + grand hall (key-201 / key-349 splat rooms). Dust, dead chandeliers.
His lantern is the only warm light.

| Clip | Pins | Mode | Dur | Status |
|---|---|---|---|---|
| 1est facade drift | palace-ext | i2v 1-pin | 5s | done |
| 1door entrance | doors-closed-door crop → enter-close | i2v 2-pin | 7s | done |
| 1hall advance | 1door-lastframe → hall-advance (chained) | i2v 2-pin | 8s | done |
| 1stop halt + look up | — | v2v from 1hall | 7s | done |

Stills: `palace-ext doors-closed enter enter-close hall-advance` (script 5).
Crops are lossless pixel cuts, never comps. `enter-door` crop is legacy, unreferenced.

## Beat 2 — The ritual (scripts 7/8, ~45s drafts)

He was looking up at HER portrait. He draws the grimoire from his coat, wakes the
circle in the statue antechamber (key-349 room, NOT the hall), and the memory takes him.

| Clip | Pins | Mode | Dur | Status |
|---|---|---|---|---|
| 2portrait push-in | portrait (mother, drained oil) | i2v 1-pin | 6s | done |
| 2take book from coat | — | v2v from 1stop | 7s | done |
| 4over-new overhead | — | t2v, behind him, no face | 6s | done |
| 4low-new descent | — | v2v from 4over-new | 6s | done, ends blazing = the answer |
| 5face trigger | ritual-face | i2v 1-pin | 5s | done |
| 5transport inward | 5face-last → bloom → memory-kid (3-pin) | i2v storyboard | 8s | done |
| 5memory daylight | memory-kid (mother + boy, profiles) | i2v 1-pin | 7s | stills done, clip pending |

CUT (files linger, unreferenced): 2read/2knife, 2hands/2face/2flash/2dream/2back,
4over/4low face-pinned pair (fallback), 6answer (folded into 4low-new flare),
book-hold/book-read/knife/circle-hands/circle-face/flash-dream/connect stills.
"WITCH" scrawl and mother's voice are POST, never generated. No readable text anywhere.

## Act III — Hell (scripts 9/10, ~32s)

| Clip | Pins | Mode | Dur | Status |
|---|---|---|---|---|
| 7gate mouth opens | — | v2v from 4low-new | 6s | done |
| 7fracture chandelier crash | hell-fracture (key-700) | i2v 1-pin, push-in + jolt | 8s | done, rerun if jolt wobbles |
| 8fall plunge | — | v2v from 7gate (t2v cut) | 10s | done, lantern LOST here |
| 9search wake-up | hell-wake | i2v 1-pin, push-in | 8s | done |
| 9rise + see her | NEW: hell-search still (her distant back-view) | i2v 1-pin | ~7s | UNWIRED — next up |

Hell B-roll in reserve: `10-dissolve-hell`, `10-zombie`, `adv-insert-hell-ignition`,
`deep-hell`, `09-edit-hell` (assembly cutaways).

---

## Assembly + budget

- Order: 0a 0b [0c] 1est 1door 1hall 1stop 2portrait 2take 4over-new 4low-new
  5face 5transport 5memory 7gate 7fracture 8fall 9search [9rise] → `28-vse-assemble`.
  Drafts total ~110–120s + titles; trim to pace in assembly (Beat 1 + Beat 2 carry the fat).
- Grade: memories 1 stop brighter + warmer; hell ember; all in assembly, not generation.
- Spend so far: stills ~15 × $0.05 ≈ $0.75; drafts ~20 × $0.30–0.60 ≈ $8.
  Remaining: 5memory + 9rise stills/clips (~$1), enhances + upscale + audio.
- Submission note draft + credits check (`01-credits.js`) before each batch.
- Visual direction bible: `CHARACTER-VISUAL-DIRECTION.html` (print to PDF).
