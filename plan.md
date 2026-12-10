# Heaven or Hell? — Full Redo Plan (v2)

## 1. Objective
- Track 3 competition film "Heaven or Hell?", due Dec 11 23:59 UK. Total ≤2min.
- Status: most acts finished, ONE new act still needed — but ALL acts get redone from
  clean refs for consistency (faces, uniforms, palace, light arc).
- Story: soldiers breach a German palace, seize the woman as a suspected witch;
  palace decays normal → dark → devastated. The officer's sealed paper (arrest warrant)
  absorbs the old footman/letter thread.

## 2. What happened (v1 archive)
- Everything generated so far moved to `outputs/v1/` (163 items, incl. `frames/`).
- `outputs/` now holds ONLY key refs (see §3). All v1 clips/stills/caches are reference
  for what to beat — do NOT chain from v1 caches; regenerate stills fresh.

## 3. Key refs (kept in outputs/ — the ONLY inputs for the redo)
- `splat-keys/` — palace anchors: key-151 (breach doors), key-201, key-251 (grand hall,
  sharpest), key-301, key-349 (sconce wall), key-400 (statue room), key-700 (mirror room).
- `splat-scan/`, `splat-probe-650.png` — splat probe/scan renders.
- `woman-face.png`, `woman-crop.png` — her identity refs (use in EVERY still she is in).
- Cast: LEAD = `man-crop-2-256.png` (male lead) | FRIEND = `friend-face.png` (new) |
  MOTHER = `woman-face.png` + `woman-crop.png` (his mother, also the witch).
  (`man-crop.png` superseded → v1; `man-crop-2.png` kept as lead-crop source.)

## 4. v1 manifest (what we beat, by act family)
- INTRO: `adv-intro-windows-alarm-7s`, `adv-intro-window-breach-10s`, `adv-v1-maids-8s`,
  `adv-v1x-alarm-7s`, `adv-v2-breach-10s` (+ stills s1a-approach/halfbody/maids, s1c-instruct).
- P1 palace entry: `adv-p1-1door-7s`, `adv-p1-1est-5s`, `adv-p1-1hall-8s`, `adv-p1-1stop-7s`
  (+ lastframes; stills p-doors-closed, p-enter×3, p-hall-advance, p-palace-ext).
- R2 ritual: `adv-r2-2portrait-6s`, `adv-r2-2take-7s`, `adv-r2-4low-6s`(+new),
  `adv-r2-4over-6s`(+new), `adv-r2-5face-5s`, `adv-r2-5transport-8s` (+ lastframes;
  stills r-bloom, r-circle-wide, r-memory-kid, r-portrait, r-ritual-face).
- H3 hell: `adv-h3-7gate-6s`, `adv-h3-7fracture-8s`, `adv-h3-8fall-10s`, `adv-h3-9search-8s`
  (stills h-hell-fracture/search/wake).
- S1 soldiers: `adv-s1-0a/0b/0c-5s` (stills s1-halt/listen/run1/run2).
- Gown thread: `adv-shot1-steps-5s`, `adv-shot2-follow-8s`(+trim-5s), `adv-gown-to-hall-8s`,
  `adv-palace-candle-8s`, `adv-bridge-8s`, stills palace-gown/s1-calm/s3a-hiding.
- Heaven/hell + tests: `adv-heaven-5s`, `adv-insert-hell-ignition-5s`, 10-forest/zombie,
  comps, demos, edit trials, camera-solve files.

## 5. Redo sequence — SUPERSEDED by the locked film plan in §11. Only §11 counts now.

## 6. Intro 5 shots (11 stills; plan v2, skill-grounded)
- S1 calm (key-700): 1 still, deserted mirror room, daylight → 5s single-pin, locked cam.
- S2 breach (key-151): 2 stills, doors closed → burst open, 4 soldiers backs → 8s 2-pin.
- S3 search (key-400): 3 stills storyboard 8s: intact → toppling/dimming → devastation.
- S4 found (key-349): 2 stills: her alone (face refs) → officer extends warrant, she recoils.
- S5 taken (key-251): 3 stills storyboard 10s: march begins → mid-hall ruin → wide doors.
- Cost ≈ 11 stills ($0.55) + 39s i2v drafts ($2.35) ≈ **$3 to full draft intro**.

## 7. Iron rules (every generation)
1. FLUX for ALL image/video. Faces survive only as pinned ref pixels or hidden blocking.
2. Every still carries its splat key as roomRef; soldiers described, never reffed.
3. Stills before video; 5s drafts first; draft every video, enhance ONLY the Ship
   (`draft_enhance` + cache; download ALL samples/caches immediately, URLs die ~1h).
4. One action + one camera move per clip; storyboards for longer takes (integer duration
   for 3+ keyframes / timestamped pins).
5. Positive phrasing only; specify lighting every time (daylight → dim → guttered).
6. Consecutive shots contrast hard (scale/location/light). Review each seam before extending.
7. Ladder on miss: geometry → light → comp → duration; 2 similar misses = change concept.
8. No `32-dissolve-chain-v2v.js` for intro; v2v script `38` parked unless revived.

## 8. Scripts & skills
- `scripts/1-forest-stills.js` + `scripts/2-forest-video.js` — F1 stills (talk-a/b, amulet)
  + F1 boards (boots t2v / talk i2v / knife v2v / amulet i2v). Root-level, 3/4 pattern.
- `scripts/advanced/`: 30-prompt-doctor, 31-cinematic-insert-t2v, 33-keyframe-bridge-i2v,
  34-audio-pass, 35-review-scorecard (draft QC), 37-flyin-i2v,
  38-intro-continuation-v2v (parked). Dead act scripts (old 3–10, 20-comp-test) → `scripts/_archive/`.
- `scripts/flux/lib/bfl.js` — patched client (6s poll, collectArtifacts, downloadAll).
- `.agents/skills/` — 10 BFL skills; route: prompt-doctor → inserts OR keyframes → generate.
- Pricing: stills ~$0.05; drafts i2v $0.06/s, v2v $0.12/s; HD enhance $0.17/s i2v.

## 9. Next actions
1. Finish U1: `node 5-underground-stills.js descent` → review faces → `node 6-underground-video.js descent`.
2. Write `7-heaven-stills.js` + `8-heaven-video.js` (ACT 5), fire the hall still first.
3. Chain acts in order; assembly cuts everything to ≤120s (drafts may run ~125s, see §11).

## 10. Forest Scene 1 (F1) — NEW ACT, 4 shots
Cast: male LEAD (harbors secret: will sacrifice friend to open hell gate) + FRIEND
(unsuspecting, dies at H3 gate). Refs: LEAD = man-crop-2-256.png, FRIEND = friend-face.png,
MOTHER = woman-face.png (amulet miniature uses motherFace).
Forest = new look, no splat key: lock ONE forest still first (gnarled black trees, mist,
cold moonlight) and reuse as env ref across all F1 stills for continuity.

- **F1-1 boots, 5s, T2V (31).** Low tracking shot, knees-down only: two pairs of worn
  period boots crunching dead leaves through black forest, mist curling. NO faces by
  construction — zero ref risk, cheapest to lock. Camera: slow lateral track, locked height.
- **F1-2 talk, 8s, I2V 2-pin (33).** Like v1 0c but two-shot. Stills-first, BOTH face refs
  pinned: still A mid-stride, friend turns to lead; still B lead eyes forward, jaw tight.
  Dialogue (short lines, loose sync accepted): FRIEND "are we there yet" (head turn =
  line 1), LEAD "we're very close" (no eye contact = tells the dread). 8s fits 2 lines;
  go 10s only if the walk needs air — integer duration not required for 2 pins.
- **F1-3 knife/amulet, 5–8s, V2V (38-style) continuing F1-2.** Same two men, faces
  unchanged: lead's hand slips to a hidden knife at his belt, suspicious sideways glance;
  a cord amulet slips from his grip and drops to the leaves. One action chain
  (touch knife → glance → drop). V2V drift risk on faces: keep heads small in frame,
  hands/forest floor carry the shot.
- **F1-4 amulet, 5s, I2V single-pin (33).** Forest-floor close-up: cord amulet in dead
  leaves, locket sprung open revealing a painted miniature of his MOTHER's face.
  Still-first (locks mother's face + locket design — new ref, save as `mother-mini.png`);
  video = slow push-in, leaves trembling in cold wind. No men on screen.
- Continuity props: knife (F1-3 → sacrifice at H3), amulet (F1-3 → F1-4 → motivation).
   Cost ≈ 4 stills ($0.20) + drafts (5+8+8+5=26s ≈ $1.60) ≈ **$2 to draft F1**.

## 11. LOCKED FILM PLAN (final — this section rules)
Story: a man leads his unsuspecting friend through forest and dead palace to a heaven
that is a trap; he trades the friend's life to wake his mother from a glass coffin;
the heaven rots into hell; the friend returns as a demon and kills him; the mother
walks out alive — and decides to revive her son. Cycle hook ending.
Rule: drafts may total ~125s; assembly cuts to ≤120s (trim heads/tails, tighten walks).

- ACT 1 THE WALK (forest, night, scripts 1-2): boots 5 → talk 8 → talk2 12 → amulet 5. =30s
- ACT 2 ARRIVAL (night, scripts 3-4): backs 6 → enter 8 → gatefind 5. =19s
- ACT 3 THE DOOR (root breach, scripts 3-4): crackb 5 → descent 5. =10s
- ACT 4 THE WAY DOWN (scripts 5-6): u1-descent 8 (faces + "Treasure."). =8s
- ACT 5 HEAVEN HALL (scripts 7-8 NEW): stairs bottom out into vast luminous white-marble
  hall, impossible light; glass coffin on a raised bier, mother asleep inside (woman-face ref).
  Still: hall-wide + coffin-close. Clips: reveal 8s + coffin push 6s. =14s
- ACT 6 THE PRICE (~10s): the demon is already there — a living shadow with ember eyes,
  never entering, only NOTICED (described, never reffed). Shadow falls over the friend →
  CUT to mother's eyes opening. Implied kill, no gore. Still: shadow-fall (1). Clip: 10s.
- ACT 7 ROT (~8s): light curdles — marble veins blacken, ember-seam motif (from amulet +
  crackb) splits the floor. v2v grade-shift off the hall clip, no new still. =8s
- ACT 8 FLIGHT (~8s): man runs with waking mother through collapsing hall. Grade refs:
  outputs/v1/frames f-___ (user picks). v2v from rot tail. =8s
- ACT 9 RETURN (~8s): demon-formed friend (silhouette-fast, ember eyes) takes the man.
  Still: demon silhouette (1, described). Clip 8s, cut before contact. =8s
- ACT 10 AMULET (~10s): mother alone on earth at dawn, holding the amulet (woman-face ref).
  She looks at it the way he once did. Decision made, method unshown. Still: mother-dawn (1).
  Clip 10s with final pulse. =10s
Draft total ≈ 125s → assembly ≤120s. Motif chain: ember seams (amulet) → root rift
heartbeat (crackb) → rot seams (ACT 7) → dawn amulet (ACT 10).
