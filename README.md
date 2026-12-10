# Narok Phum

![Narok Phum poster](poster.jpeg)

- **Event:** FLUX: In Production (https://www.encodeclub.com/programmes/bfl-flux-in-production)
- **Track:** 🎬 Heaven or Hell? — Studio Babelsberg × Black Forest Labs (Track 3)
- **Format:** ≤ 2 min short · generated entirely with FLUX (Black Forest Labs)

> **Logline:** A grown son journeys into heaven and hell to rescue his mother from the unknown.

*Narok Phum* refers to Buddhist hell. For this AI film we reimagine it in a more Western style — haunted palace imagery extracted from the track's splat assets, where the characters follow the demo video.

## ▶ Watch & quick links

- 🎬 **Film (YouTube):** https://www.youtube.com/watch?v=IYG7UL0OsfQ
- 🎞️ **Visual direction deck:** [index.html](index.html) — characters, environments, dialogue spine, storyboard (frames in [`images/`](images/))
- 🖼️ **Poster:** [poster.jpeg](poster.jpeg)
- 🗺️ **Splat keys / locations:** [`splat-keys/`](splat-keys/)

## Characters

- **The son** — a grown man who wants to **rescue his mother**, trapped in hell by the unknown.
- **The friend** — the companion the son **tricked** into searching a palace for **gold**.
- **The mother** — the captive in the **glass coffin**, woken by her son.
- **The unknown** — the towering **smoke power** holding hell — **ember-eyed**, claiming **souls as its price**.

## Story

The son enters the **decaying palace** with his companion, searching **every door** for the **underground gate**. They descend into a **heaven-like hall** where a **coffin** stands at the center and **the unknown** waits beside it. Desperate, the son **betrays his friend**, offering the friend's soul to **revive his mother**. The unknown revives her and they reunite — but it **turns the hall into hell**. Both flee, yet in the tunnel their friend, **now a demon**, blocks the exit: 'What you did to me.' The son fights to **delay him** as his mother escapes; once she is out, the **gate closes**, trapping all of them. **Smoke spreads**, dragging them back into hell. Beyond this short, she may seek a descent while they remain **the unknown's prisoners**.

## FLUX 3 features used

FLUX 3 is Black Forest Labs' generative media model for creating images and video from text prompts, reference images, and existing clips. In *Narok Phum* it is the sole production engine — every cast still, shot, line of dialogue and sound bed in the film is generated through it, then reviewed and assembled locally.

All image/video generation goes through one shared lib. — [`scripts/flux/lib/bfl.js`](scripts/flux/lib/bfl.js) (submit → poll → download **all** `samples[]` + `draft_caches[]` before expiry). Act scripts only declare boards; the client sends:

| Feature | Where |
|---|---|
| Text-to-image + multi-reference image edit (identity-locked stills) | Stills scripts 1, 3, 5, 7, 9 — face/plate refs passed per preset |
| Image-to-video, 1 pin (approved still → motion) | Most boards, e.g. [`scripts/8-heaven-video.js`](scripts/8-heaven-video.js) `coffin` |
| Image-to-video, 2 pins (opening/closing keyframes; hard-cut shot pairs) | [`scripts/2-forest-video.js`](scripts/2-forest-video.js) `talk`; [`scripts/10-hell-video.js`](scripts/10-hell-video.js) `tunnel-block`, `surface-closed` |
| Video-to-video continuation (previous clip as `start_video`) | `knife` (script 2), `chase-new`, `tunnel-sep-new`, `surface-closed-new`, hell options (script 10) |
| Text-to-video | `boots` ([`scripts/2-forest-video.js`](scripts/2-forest-video.js)) |
| Native audio (`generate_audio`) — dialogue + one continuous sound bed | Dialogue boards across scripts 2, 4, 6, 8, 10 |
| Draft mode → enhance keepers only (`draft_caches`) | [`scripts/0-enhance.js`](scripts/0-enhance.js) |
| 16:9 HD, per-board duration (3–10s), async polling with backoff/expiry handling | `bfl.js` + every `board()` |

## Script pipeline (1–10)

Each act is a stills script → review gate → video script pair. Run from `scripts/`; outputs land in `../outputs/`.

| # | Stage | Script | Makes | Run |
|---|---|---|---|---|
| 0 | Enhance keeper | [0-enhance.js](scripts/0-enhance.js) | HD enhance of an approved draft | `node 0-enhance.js <draft-name> [fhd]` |
| 1 | Forest stills | [1-forest-stills.js](scripts/1-forest-stills.js) | talk-a/b, amulet still | `node 1-forest-stills.js [talk-a\|talk-b\|amulet\|all]` |
| 2 | Forest video | [2-forest-video.js](scripts/2-forest-video.js) | boots (t2v), talk (2-pin), knife (v2v), amulet | `node 2-forest-video.js [boots\|talk\|knife\|amulet\|all]` |
| 3 | Palace stills | [3-palace-stills.js](scripts/3-palace-stills.js) | backs, entry, decayed-room plates | `node 3-palace-stills.js [backs\|entry2\|doors-decayed\|entry-decayed\|all]` |
| 4 | Palace video | [4-palace-video.js](scripts/4-palace-video.js) | night/dawn walk-ins, door entry | `node 4-palace-video.js [backs\|fronts\|fronts-walk\|backs2\|enter\|all]` |
| 5 | Underground stills | [5-underground-stills.js](scripts/5-underground-stills.js) | lantern descent still | `node 5-underground-stills.js [descent\|all]` |
| 6 | Underground video | [6-underground-video.js](scripts/6-underground-video.js) | descent (friend asks, lantern gutters) | `node 6-underground-video.js [descent\|all]` |
| 7 | Heaven-hall stills | [7-heaven-stills.js](scripts/7-heaven-stills.js) | hall, coffin, talk, point plates | `node 7-heaven-stills.js [hall-wide\|coffin-close\|talk-heaven\|point\|all]` |
| 8 | Heaven video | [8-heaven-video.js](scripts/8-heaven-video.js) | exit, reveal, talk, point, coffin | `node 8-heaven-video.js [floor\|reveal\|talk\|point\|coffin\|all]` |
| 9 | Hell stills | [9-hell-stills.js](scripts/9-hell-stills.js) | causeway, chase, tunnel, surface plates | `node 9-hell-stills.js [causeway\|…\|tunnel-demon\|surface-cry\|all]` |
| 10 | Hell/tunnel video | [10-hell-video.js](scripts/10-hell-video.js) | escape, chase, tunnel fight, gate seal | `node 10-hell-video.js [escape\|…\|tunnel-sep-new\|surface-closed-new\|all]` |

## How character dress & looks stay consistent

1. **Identity refs (faces never re-invented):** son `man-crop-2-256.png`, mother `woman-face.png`, friend `friend-face.png`, Demon Lord `demon-ref.png` (in `outputs/`). Every still preset lists its refs explicitly; video boards pin only approved, reviewed stills — never two different faces.
2. **Wardrobe constants (verbatim in every stills script):**
   - Son — [`1-forest-stills.js#L23`](scripts/1-forest-stills.js#L23), [`3-palace-stills.js#L26`](scripts/3-palace-stills.js#L26), [`5-underground-stills.js#L14`](scripts/5-underground-stills.js#L14), [`7-heaven-stills.js#L18`](scripts/7-heaven-stills.js#L18), [`9-hell-stills.js#L37`](scripts/9-hell-stills.js#L37): *"dark homespun wool coat with high collar, waistcoat, cravat, dark trousers, scuffed boots, worn dark cap pulled low"*
   - Friend — `#L24` / `#L27` / `#L15` / `#L19` / [`9-hell-stills.js#L39`](scripts/9-hell-stills.js#L39): *"patched linen shirt, worn leather vest, dark trousers, worn shoes, bareheaded with dark tousled hair, never a cap"*
   - Mother — [`7-heaven-stills.js#L20`](scripts/7-heaven-stills.js#L20), [`9-hell-stills.js#L38`](scripts/9-hell-stills.js#L38): *"ivory-white soft linen burial gown with long sleeves and high neck, no jewelry"*
3. **Reference chains for plates:** causeway-1 → causeway-2 → chase still; tunnel-block still → tunnel-sep/tunnel-demon; sep-new's extracted last frame → tunnel-demon still. Later shots anchor on earlier approved frames, not on fresh text.
4. **Review gates:** each stills script prints CHECK items (faces vs refs, coats/cap, figure count, geography) — video does not run until the still passes. Video scripts also skip boards whose pins are missing and name the exact still to generate.
5. **Voice anchors:** son — *low guarded adult male, urgent gentle*; friend — young, open, breathless (until the tunnel borrows the Demon Lord's depth); Demon Lord — *deep layered inhuman, slow and clear*, foreground over rumble.

## How to run

Prerequisites: Node.js, and a Black Forest Labs API key in `scripts/.env` as `BFL_API_KEY` (git-ignored — never commit it). Check balance anytime with `node flux/01-credits.js` (from `scripts/`).

```powershell
cd scripts

# Act I — forest (stills first, REVIEW faces/coats/count, then video)
node 1-forest-stills.js all
node 2-forest-video.js all

# Act II — palace + underground descent
node 3-palace-stills.js all
node 4-palace-video.js all
node 5-underground-stills.js descent
node 6-underground-video.js descent

# Act III — heaven hall: find her in the glass coffin
node 7-heaven-stills.js all
node 8-heaven-video.js all

# Act IV — hell escape, tunnel sacrifice, gate seal
node 9-hell-stills.js causeway
node 9-hell-stills.js escape-causeway
node 10-hell-video.js causeway-escape-back
node 9-hell-stills.js tunnel-block
node 9-hell-stills.js tunnel-shock
node 10-hell-video.js tunnel-block
node 10-hell-video.js tunnel-sep-new
node 10-hell-video.js surface-closed-new

# Review drafts, then enhance only the keepers
node advanced/35-review-scorecard.js ../outputs/adv-hell-*.mp4
node 0-enhance.js <approved-draft-name>
```

## Production notes

- **FLUX-only generation.** Lighting/grade shifts (e.g. memory warmth) are done in assembly, never baked into generation prompts.
- **Continuity rules:** stills before video · pin only reviewed stills · one action + one camera move per clip · v2v continues the source clip's exact ending pose, pace and camera · conversing figures face each other, never "past the lens."
- **Finale chain (script 10):** tunnel escape → friend-demon blocks ("What you did to me.") → son pins him ("GO! Don't look back!") → smoke Demon Lord arrives ("Your soul belongs to me.") → gate seals → mother sits, crying, full face.

## License

Released under the [MIT License](LICENSE) — see [LICENSE](LICENSE) for the full text. 