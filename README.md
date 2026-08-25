# 4Sides Frenzy

A polished, fully playable educational arcade game: catch falling shapes
with four sides, avoid circles and triangles, across six levels plus a
bonus stage. Built in vanilla JavaScript (ES modules), HTML5 Canvas, and
CSS — **zero build tools, zero external dependencies, zero asset files.**

## Reconciled against the source (Canva deck + development spec)

The Canva/PDF concept and the accompanying development spec agree on
almost everything, but a few things needed explicit reconciliation —
documented here rather than silently decided, per the spec's own
instruction (section 58) to surface conflicts instead of hiding them.

**No lives/hearts system, despite hearts appearing in the mockups.** The
spec is explicit and repeated: "Do not introduce a three-lives system...
the primary Game Over condition is TIME EXPIRES." The Canva hearts never
had their function specified in writing anywhere, so this isn't really a
conflict — the spec resolves a genuine ambiguity. Showing decorative
hearts that don't actually do anything would mislead players into
thinking wrong catches cost a heart when they don't, so hearts are left
out of the HUD entirely rather than displaying something false.

**Levels 4–6 naming.** The spec only names Levels 1–3 explicitly (Garden
of Squares/Rectangles/Rhombus) and defers the rest to "the exact visual
concepts from the Canva/PDF." Matching the confirmed level-select icon
order (parallelogram, trapezoid, kite), Level 4 = Garden of
Parallelograms, Level 5 = Garden of Trapezoids, Level 6 = Garden of
Kites.

**"Quadrilateral Slice"** is included as a bonus 7th stage, unlocked
only after completing Level 6, using the same core catch mechanic with a
harder/stormier reskin (faster fall speed, tighter time budget, rain
visual overlay) rather than a different control scheme invented from a
single ambiguous slide.

## A real content-accuracy problem, caught before writing gameplay code

Level 2's icon and falling shapes in the source deck are drawn as
**stadium/pill shapes — fully rounded semicircular ends, not four
straight sides.** That's not a quadrilateral; it has two straight edges
and two curved edges. In a game whose entire premise is "count the
sides," using a shape that doesn't actually have four sides to represent
"rectangle" would silently teach the wrong thing. `ShapeRenderer.js`
draws Level 2 as an actual rectangle — four straight sides, right
angles, lightly rounded *corners* (not rounded *ends*) for the friendly
house style.

**A second version of the same issue was caught visually after building**,
in two places:
1. The Home screen's small decorative background shapes were rendering
   as pills again — a fixed 6px corner radius overwhelmed the shape at
   small sizes. Fixed by making the corner radius scale with shape size.
2. **Level 6's kite icon was visually indistinguishable from Level 3's
   rhombus** — both rendered as plain symmetric diamonds at icon size,
   which defeats the point of teaching them as different shapes. The
   kite is now drawn with a deliberately asymmetric silhouette (short
   top lobe, long tail — a real kite shape), confirmed distinct from the
   rhombus in a side-by-side screenshot.

## Exact spec compliance, verified (not just implemented)

- **The exact instruction text is present, word-for-word, unmodified**
  ("Catch Or Tap only the shapes with 4 sides / Move your basket left
  ⬅️ and right ➡️ to catch shapes. / Avoid circles and triangles.") —
  confirmed by reading it directly out of the rendered DOM in a real
  browser test, not just checking the source code.
- **Scoring and accuracy formulas match the spec's own worked example**
  (8 correct, 2 wrong, 2 missed → 66.7%) — verified with a Node unit
  test against the isolated `ScoreCalculator.js` module, *and* with a
  real-browser test that drives the actual, unmodified `GameEngine`
  through a deterministic catch/wrong-catch/miss/avoid sequence and
  checks the resulting score and accuracy come out exactly right.
- **Avoided incorrect shapes are structurally guaranteed not to affect
  accuracy** — `computeAccuracy()` only accepts three parameters
  (correct, wrong, missed); there's no slot for an "avoided" count to
  leak in, so this can't regress silently.
- **Level progression** (more shapes, faster speed, higher reward per
  level) verified against the spec's recommended numbers exactly:
  totalShapes 20/25/30/35/40/45, correctReward 5/6/7/8/9/10.

## Difficulty balancing — a real bug caught by computing, not guessing

My first pass at per-level time limits technically worked but was
*backwards* in spirit: because higher levels have proportionally more
shapes at a shorter spawn interval, the "natural completion time" stayed
roughly flat (~23–26s) across all six levels, while I'd scaled the time
limit up linearly — which meant Level 6 ended up with *more* forgiving
time pressure than Level 1 (buffer ratio ballooned from 1.95x to 2.88x),
fighting the spec's "increasingly challenging" requirement. Caught by
actually computing the ratios (`node -e` one-liner) rather than
eyeballing the numbers, then rebalanced to a consistent ~1.7–2x buffer
across all six levels (and a tighter ~1.4x for the bonus stage, since
it's meant to be the hardest).

## Architecture

A third distinct pattern from the earlier two projects, chosen to fit
this game's actual shape: Rootopia's clean Scene-lifecycle pattern for
every surrounding screen (Home, How To Play, Level Select, etc.), plus
**one reusable canvas-based `GameEngine`** for the real-time gameplay
itself — appropriate here because this is a continuous-motion, real-time
action game (many shapes falling and colliding simultaneously), unlike
Rootopia's static puzzle scenes, where SVG-in-DOM was the better fit.

```
index.html
css/styles.css        — flat/geometric design system, fixed app-shell
                         viewport (no page scroll), responsive to 360px

src/
  core/
    Scene.js            — base Scene class + SceneManager
    GameEngine.js        — THE one reusable gameplay engine (spec
                           section 44 — every level, including the
                           bonus stage, is this same class driven
                           entirely by a level config object)
    ScoreCalculator.js    — pure scoring/accuracy math, isolated from
                           the DOM specifically so it's independently
                           unit-testable against the spec's formulas
    ShapeRenderer.js      — canvas shape primitives (square, rectangle,
                           rhombus, parallelogram, trapezoid, kite,
                           circle, triangle) with the content-accuracy
                           fixes described above
    InputController.js    — keyboard (arrows + A/D), on-screen buttons,
                           touch-drag, and tap-lanes, all coexisting
                           without fighting each other
    AudioManager.js        — synthesized Web Audio sound, no audio files
    SaveManager.js          — localStorage persistence, versioned key
                           "4sidesFrenzy_v1" per spec section 33

  data/
    levels.js             — every level's full configuration (shape
                           type, count, speed, reward, time limit) —
                           the single source of truth the engine reads

  scenes/
    HomeScene.js / HowToPlayScene.js / LevelSelectScene.js /
    LevelIntroScene.js / GameplayScene.js / LevelCompleteScene.js /
    GameOverScene.js / FinalCompleteScene.js / SettingsScene.js

  main.js                 — registers every scene, boots into Home

test/
  scoring_test.mjs         — pure-logic unit test against the spec's
                           exact worked example (66.7% accuracy)
  levels_test.mjs           — data-integrity test (level progression,
                           distinct real quadrilaterals, the Level-2
                           rectangle fix structurally guarded)
```

## Play it

Open `index.html` in a modern browser. Because it's a static site with
ES modules, some browsers block `file://` imports — if you see a blank
screen, serve it locally instead:

```bash
cd 4sides-frenzy
python3 -m http.server 8000
# then open http://localhost:8000
```

Deploys as-is to GitHub Pages, Netlify, Vercel, or any static host — no
server-side dependency for core gameplay.

## Testing performed

- `node test/scoring_test.mjs` — pure scoring/accuracy formula checks,
  including the spec's own worked example and edge cases (zero
  interactions, negative score).
- `node test/levels_test.mjs` — level data integrity (six distinct real
  quadrilaterals, strictly increasing shape count/speed/reward, the
  rectangle content fix, bonus-level unlock requirement).
- `node --check` across every source file.
- A real Chrome browser test suite (Puppeteer + Chrome for Testing)
  covering: the exact instruction text present in the rendered DOM;
  Level 1 unlocked and Levels 2–6 locked on first load; the HUD showing
  Level/Timer/Score in the spec-mandated positions with a live-rendering
  canvas; pause/resume; no page scroll on desktop or mobile; mobile
  on-screen controls visible and unobstructed; level-unlock persistence
  surviving a real page reload via `localStorage`.
- A second real-browser test that drives the **actual, unmodified**
  `GameEngine` (only the shape spawn *sequence* is overridden for
  deterministic timing — falling, collision, scoring, and completion
  logic are all untouched) through one correct catch, one wrong catch,
  one missed target, and one successfully-avoided distractor, and
  confirms the resulting score and accuracy match the spec's formulas
  exactly.
- Direct visual confirmation (screenshots) of every screen, including a
  live gameplay capture during an actual run (verified non-trivial by
  sampling canvas pixel color variety, confirming multiple distinct
  shapes were genuinely on screen and rendering, not just a static
  background).

## Known limitations / next steps

- Sounds are synthesized tones (Web Audio), not produced/mixed audio.
- Background music is wired into settings/persistence but no music track
  is implemented (spec section 39 explicitly allows this: music is
  optional, sound effects are the required minimum).
- The four extra themed scenes from the source deck (classroom, night
  city, park, playground) are out of scope for this build, per the
  earlier scoping conversation — the spec's required six levels plus the
  bonus stage are complete.
