# Hexwind – project notes

Hand-over notes for continuing development (with or without Claude). Last updated 2026-11-30.

## What is in this repository

| Path | What it is | Live at |
| --- | --- | --- |
| `world/index.html` | **Hexwind, chapter one: The First Breath.** 3D low-poly co-op adventure with a level editor, shared online worlds and multiplayer. The main project. | `https://untotaufurlaub.github.io/HexWindRally/world/` |
| `index.html` | **Hexwind Rally**, the earlier prototype: a witch broom racer for 1–4 players. Kept as is. | `https://untotaufurlaub.github.io/HexWindRally/` |
| `tools/test/` | Offline stand-ins used to test the game without internet (see *Testing*). Not loaded by the game. | – |

Both games are single self-contained HTML files. External code is loaded from CDNs at runtime: Three.js 0.160.0 (unpkg, via import map), PeerJS 1.5.4 (unpkg), Google Fonts. No build step.

## Design rules (agreed with the designer)

1. **A dense world.** Every area is packed with player interaction; nothing is vast and empty for its own sake. Unused space stays void rather than becoming bloat; the long-term goal is to fill the void with purposeful areas. Purpose tags show how densely each area is used. Earlier areas are revisited and gently changed later (change, progress, impact on familiar ground). No throw-away levels.
2. **A small toolbox, used in many ways.** New mechanics are rare; each is used many times so the player grows into it. Uses grow from simple to harder at a pace that fits the skill. Mastered challenges return as basic moves. The player chooses which tool solves a situation.
3. **Progress in many forms.** Because mechanics are rare, progress also comes as terrain rewards (the world changes: new ground, a new ramp).
4. **Highlights belong to everyone.** Highlight achievements are triggered by all players reaching the goal and gathering together.

Working preference: before adding anything, ask what purpose it serves. Keep replies to the designer in English, concise, mobile-friendly.

## Area pattern (applies to every area and level)

Every area is built on this pattern, so it returns in every level:

- **One great tree per area.** Reviving it brings the colour back to that area. Trees tell more of the story and, besides the colour, bring environment changes spread across the area.
- **Stone witches** are the steps toward a tree. Each tree has a **list of witches** that must be awake. Waking a witch spends the wind seeds she needs; players choose which witch to wake. Her reward is a **skill** or a **landscape change**; her landscape changes are fairly big but local.
- **Quest indicator:** above each tree hangs one **void cloud per required witch**. Waking a witch sends a **wind hex spark** to the tree that takes the place of her cloud, so the tree shows how many witches are still missing.
- **Story again:** each tree has a speech bubble to interact with, so players can hear its story again.
- **Highlights belong to everyone** (rule 4): a witch wakes and a tree revives only when every player has gathered there.

Engine support (2026-11-29): built are trees with a witch list, void clouds and sparks, the Listen button, gathering at statues and crowns, seed spending, and witch landscape changes (`raises`). Colour, music and fog already return with progress, but for the whole world at once (grey filter, music layers, fog distance; full once every tree is revived; only the tree crowns turn green one by one). Not supported yet, for any level: making that return **local to the tree's area**, witch skill rewards, and a tree's spread-out environment changes.

## Story and world

- The curse is **stillness**: the wind has died, the world turns grey and silent. Colour and music layers return as the wind comes back.
- Four witches are formed from the grove's light by **the Storyteller** (a great tree). In single player, three are computer-controlled.
- **Stone witches** are predecessors who fell where the wind failed; waking one is a story beat and changes the land.
- Long-term goal: the highest island (later chapters). Planned regions: Meadow downs (sheep-like animals: obstacle, grazing reshapes ground, bounce), Whisper forest. Birds marking/making streams, leaf throw and streams are saved for later regions.

## Chapter one: the Storyteller grove (default level)

Theme: **speed and take-off**. Co-op idea: **trigger zones** (N witches must stand in a ring). Free order with a nudged path, calm/tense beats alternate, 20–30 min target, fog hides everything beyond the grove until the revival. 3 wind seeds.

Layout: a circular hub (h 20) with the tree in the centre; events branch out from it.

| Beat | Where | What happens |
| --- | --- | --- |
| 1 calm | Hub, four-witch zone | All four stand in the ring → seed 1 is freed at the end of the **clean course** (north). Take off over a small gap to reach it. |
| 2 tense | **Obstacle course** (east) | A three-witch zone at the start lowers the fence around the **nest tree**. The fourth witch bonks the tree; the bird flies off and drops seed 2 in the **finish meadow** (uphill, rough = braking). Leaving the start before the drop scares the bird home; anyone waiting at the finish makes it refuse to drop. The bird takes the seed back after 6.5 s. |
| 3 calm | **Valley** (pit at the rim, south-east) | Seed 3 on the floor; a spiral **ridge** along the wall leads back up. |
| 4 tense | Valley jump | Only a full-speed take-off from the hub lands on the **outcrop hill** beyond; a slow jump hits the hill's foot and drops into the valley. |
| 5 calm | Statue on the hill | With 3 seeds (`need`) and **all players** gathered, Wren wakes and raises the hidden **final ramp** (terrain reward). |
| 6 tense | Ramp foot | A four-witch zone opens the gate; everyone races down the hill and the ramp and flies up to the tree's crown. |
| 7 calm | Crown | The tree revives, the fog lifts, chapter end. |

The design doc (claude.ai Docs, "Hexwind: Storyteller grove design") holds the same in longer form.

## Code architecture (`world/index.html`)

One `<script type="module">`, organised in marked sections (`// ================= NAME`):

| Section | Responsibility |
| --- | --- |
| SOUND | Web Audio synth: 4 music layers (pad, bass, arpeggio, sparkle) unlocked by progress, wind noise by speed, SFX (`audio.seed()`, `zone`, `bonk`, `screech`, `wake`, `revive`). No audio files. |
| LEVEL DATA | `defaultLevel()` builds the grove; `level` is the live level (format below). |
| GROUND | Terrain is sampled per **layer** onto 2 m grids (`sampleGround` → `G.L`, one `{l,H,RG,B}` per layer); `VOID` = no ground. `groundAt(x,z,y)` = the ground something at height y stands on (highest layer whose rock bottom is not above y; without y: top-most). `groundL/underL(l,x,z)` = top / rock bottom of one layer, `isRough(x,z,l)`. `buildTerrain()` makes the flat-shaded mesh and `buildUnderside()` the rock. |
| WORLD OBJECTS | `buildObjects()` creates meshes, colliders (`W.obs`), seeds, zones, fences, gates, statue, tree, bird from `level.objects`. `buildObjectsKeepState()` rebuilds after edits/terrain changes without losing progress. |
| FLIGHT MODEL | `physics(dt, input)`; constants in `P` (see below). |
| STORY, QUESTS | `prog` (progress; `prog.woke` = ids of woken statues, `prog.statue` = any woken), `questTick` (host/solo only), `fx()` = effect shown locally and broadcast to everyone, `collect`, `releaseSeed`, `openGate`, `raiseGround`, `wakeStatue`, `revive`. `players()` lists every real witch. |
| SEED BIRD | Bird state machine: `nest → fly → dropped → swoop → home`, plus `scared`, `decline`, `flee`. |
| COMPANIONS | Computer witches (`mates`); `activeMates()` = 3 minus remote players. `assignRoles()` fills open roles: zone slots, bonker, runner, statue gathering, else follow. They move by scripted easing (they cheat on purpose). |
| ONLINE WORLDS | Firestore over plain REST (`cloudLoad`, `cloudSave`, `scheduleCloudSave`). Config in `const FIREBASE`. |
| SHARED-WORLD SESSION | PeerJS networking, snapshots, interpolation (`Track`), editor pen, join/host logic. |
| GAME FLOW | `startGame(kind)` with kind `new`, `continue`, `edit` (test play from editor, no saving), `world` (shared world). `showMenu`, `respawn`. |
| EDITOR | Top-down 2D canvas editor (`ed`), foldable properties panel (*▾ Panel* button, `hexgrove.edFold`), toolbar groups Ground/Objects/Quest, **layer picker** (▼ name ▲; tap the name for the layer's base height; layers above hidden, below dimmed, new items go on the shown layer, items have a `layer` field), **multi-select and groups** (*Select* button or Shift: tap to add/remove, drag a box; drag any picked item to move all; *Group* stores a shared `grp` on the items so tapping one picks the whole group, a second tap picks just that one; Ungroup, Duplicate, Delete, layer for the whole selection), properties panel, **jump reach** (selected ground area: gold ring = same-height jump over void from its run-up speed — longest straight run from standstill on its surface, rolling off the rim, steady pull; blue ring = fastest take-off anywhere, steepest smooth downhill; heights ignored; `jumpDist`, `runSpeed`), undo, purpose map, **story graph**, level file import/export. |
| STORY GRAPH | Editor *Story* button: a read-only graph of how the quests lead to each other, built from the level data (`sgBuild` → nodes, edges, rows; `sgRender` draws SVG into `#sg`; `sgProps` fills the properties panel). See *Story graph* below. |
| LOOP | `frame()`: physics, quests or client tick, companions, remote witches, net tick, camera, render. |

### Flight model (`P`)

Hover when slow; speed builds only on the ground (`ACC` 9, max `GMAX` 26 on smooth, `GMAX_ROUGH` 16 on rough; rough ground also brakes 2.2× harder). Downhill accelerates (`SLOPE`). Take-off needs `TAKEOFF` 13 m/s and pulling up. In the air: climbing costs speed (`COST`), drag `DRAG`, below `LIFT` 11 m/s you sink. Pull sets the target climb rate on one smooth, ordered curve: full push dives at `DIVE` 14, no pull sinks steady at `SINK` 2.5 m/s, full pull climbs at `CLIMB` 13 (level flight over ground at about 16 % pull). Input noise is filtered only in the input: tilt dead zone 6 % steer / 10 % pull, drag-stick dead zone 8 %, both rescaled so control starts smoothly (`dz`). Over void an extra 14 m/s² pulls you down (holding level needs about 55 % pull). Walls: terrain rising faster than 1.2 per metre blocks you (bonk if fast). Obstacles stun ("bonk") for ~0.9 s. Over void you fall and respawn at the last seed. **Island undersides** (`buildUnderside`, constants `UNDER`): brown rock below all ground, hanging from the rim (1.5 m thick at the edge, deeper toward the middle), heights kept in `G.B` / `underAt()`. The rock is solid: hitting it from the side or below bonks or stops you, and under an island you fall like over void. Arriving from the void up to 1 m below the top still lands; deeper you hit the rim (the old "lift onto the top" helper is gone; players use the reset button).

Controls: keyboard A/D steer, W push (accelerate/dive), S pull (take off/climb/brake). Phone: tilt relative to the pose when the race started (works in any screen orientation), or drag on the screen.

### Level format (version 2)

```
{ version: 2, name, spawn: {x, z, yaw°, layer?},
  layers: { "1": {base: 45}, ... },   // optional: base height per layer
  ground: [ ...areas, applied in order; later ones act on earlier ones ],
  objects: [ ... ] }
```

**Layers** (floating islands): every area, object and the spawn may have `layer` (0 = base ground, default; 1–9 = islands). Each layer is its own ground: shapers only act on areas of their layer, heights count from the layer's `base`, objects sit on their layer's ground. Witches fly under islands (the rock is solid), land on whichever ground is below them, and zones count only witches standing on the zone's layer. Computer witches still move by scripted easing and may pass through islands.

Ground **base areas** decide where ground exists (top-most wins): `circle {x,z,r,h}`, `rect` = slope `{x,z,w,l,rot°,h0,h1}` (h0 at the back, h1 at the front along `rot`), `path` = walkway `{w, pts:[[x,z,h],...]}`. Flags: `rough`, `hidden` (until raised by a statue or zone), `id`, `tags` (purposes).

Ground **shapers** bend what is under them: `hill {x,z,r,h,h0,soft}` (h = top, h0 = foot; soft 0 cone … 1 plateau; a pit is a hill with h < h0) and `ridge {w, side, h0, pts:[[x,z,h],...]}`. `mode`: `blend` (ease toward the shape's height), `raise` (at least; can create ground over void), `lower` (at most), `add` (on top). `rough`: `keep` / `smooth` / `rough`.

All areas and objects may also have `layer` and `grp` (group name).

Objects: `rock {r}`, `tree {name, needs:[statue ids], story}` (great tree; `needs` default = all statues; one void cloud per needed witch hangs 40 m above it and her wind hex spark flies there when she wakes; revives when its witches are awake and every player is at its crown for 1.5 s; `story` lines separated by `|` are replayed with the *Listen* button near the trunk; the chapter ends when every tree is revived), `nest` (bonk target), `statue {name, need, raises, color, story}` (`story` = her wake-up lines, `|` between lines; empty = two short default lines; older levels get Wren's lines added on load by `fixLevel`) (asleep: grey stone; awake: over 1.6 s she takes her colours — robe `color`, default from a palette — pops, floats, gets a glowing hat star, three orbiting stars and gold sparkles) (wakes when `need` unspent seeds are collected — default all — and every player gathers within 20 m; waking **spends** the seeds (`prog.spent`), so players choose which witch to wake; the editor warns when all statues together need more seeds than the level has; several statues per level are fine; the HUD counter shows the nearest sleeping statue by name and glows when the goal switches), `seed {hidden}` (hidden = caged until a zone frees it), `birdseed {nest, zone, grab}`, `zone {r, need, target}` (target: a seed id → free it, a gate id → open it, a hidden ground id → raise it, a fence id → lowered while the zone holds), `fence {r}`, `gate {w, rot}`. All have `x, z, id, tags`.

### Story graph (editor)

For reviewing the story, not the map. *Story* in the editor toolbar swaps the map for a top-down graph:

- **Steps:** rings (zones), wind seeds, nest trees, fences, gates, hidden ground, stone witches, great trees. Rocks, plain ground and area events (jumps, slopes) are left out; calm/tense is not shown.
- **Solid arrows** come from the data: ring → its target, nest and start ring → bird seed, witch → ground she raises, witch → tree that waits for her. Two are read from positions: a fence around a nest guards it, and a step standing on hidden ground comes after that ground rises (skipped when it would make a loop, e.g. seed 3 in the valley under the ramp). An arrow that a longer path already implies is dropped.
- **Highlights are split:** a blue *All gather* step (seeds feed the witch's, the witch feeds the tree's) leads to the event (*Wren wakes*, *the Storyteller revives*). Both boxes are the same object.
- **Seeds and witches:** seeds are a shared count, so a seed has no fixed witch. A seed tag naming a witch (her full name or first word, any case: `for Wren`) draws a **dashed gold** suggested link; untagged seeds join a **merge line** that feeds every witch. The game logic ignores these tags.
- **Dead ends** (a step with no line out, e.g. the gate) check their tags the same way: a tag that names another step, by id (`storyteller`, optionally after `for `/`to `) or by a witch's or tree's name (`for the Storyteller`), draws a dashed link to it. The chapter-one gate has `for the Storyteller`, so the crown gathering comes after it. Seeds keep their own rule (witch names only).
- **Problems** get a red `!` (and show in the editor warnings): missing ids, a caged seed no ring frees, hidden ground nothing raises, a ring or witch pointing at something it can't trigger, a `for …` tag naming no witch (or, on a dead end, no step), a tag pointing back to an earlier step, more seeds tagged for a witch than she needs.
- **Zoom:** pinch or mouse wheel (around the fingers / pointer), drag to pan, *Fit* = whole width. The zoom is remembered on the device (`hexgrove.sgZoom`).
- **Tap a step** to see its problems, edit a witch's wake-up lines or a tree's Listen lines (one per row), or *Show on map* (switches to its layer, centres and selects it).
- The trees' revival lines are still built into the code (`revive`).

### Multiplayer (shared worlds)

- **One code per world.** Opening a code first tries to register PeerJS id `hexwind-grove-v1-CODE`. Success → you are the host and the world loads from Firestore (or is created from your local level). Id taken → you join that host. If the host leaves, a client automatically reopens the world and becomes host. "Leaves" also means silent: a host that sends nothing for 8 s (`HOST_TIMEOUT`, e.g. a killed or frozen phone tab) counts as gone. Each client then waits a random 0.6–2.1 s and tries to claim the id: the first one wins, the others join it. While the dead host's id is still registered at the PeerJS broker (until the broker notices the host is gone), clients keep retrying for up to 75 s (`REOPEN_FOR`). The new host loads the world from Firestore (the last save is at most ~2.5 s old). The host also drops a client that has been silent for 10 s (`CLIENT_TIMEOUT`), which frees its slot and the editor pen.
- **Host is authoritative** for quests, the bird, zones and computer witches. Clients simulate only their own flight and report pickups/bonks.
- **Messages** (JSON): client→host `hi`, `st` (own state), `col` (seed pickup), `bonk`, `pen?`, `penOff`, `lvl`; host→client `wel` (id, level, snapshot, pen), `ss` (all player states + quest snapshot, ~15/s), `ev` (say/flash/hint/sfx), `pen`, `lvl`, `full`.
- **Two channels per client:** a strict (reliable, ordered) one for everything important and a loose one (`reliable:false`, metadata `{fast:1,id}`) for `st`/`ss`, so a lost packet doesn't freeze movement.
- **Player state:** `[x,y,z,yaw,steer,vy,spin,stunned,grounded,speed,senderTime]`.
- **Smoothing (`Track`):** remote things are drawn slightly in the past and interpolated between samples; late updates are extrapolated up to 0.35 s. The delay adapts per player (98th percentile lateness + 60 ms, 110–450 ms) and drifts by at most 6 % of real time. The clock offset is eased, not jumped. Tuned against a real phone-host log (bursty Wi-Fi with ~300 ms freezes): jerky frames went from 96 to 3 of ~1150.
- **Editor pen:** one editor at a time; edits are sent as the whole level (~7 KB) 0.4 s after a change; the host rebuilds and saves online 2.5 s later.
- **Net overlay** (`Net` button): updates/s, gaps, current delay, and a *Copy log* for analysis.
- Up to 4 witches; computer witches fill empty slots and zones count both.

### Online saving (Firebase)

- Project **`hexwind-world`** (Firestore, Standard edition, database `(default)`, EU location). Spark (free) plan: 50K reads / 20K writes a day.
- Document `worlds/{CODE}` with string fields `level`, `prog` and timestamp `updated`, written via REST `PATCH` with the web API key (public by design; the rules decide access).
- Rules: anyone may read; writes only to 4–8 character codes, only those fields, level < 300 KB. **Anyone with a world code can edit that world**, by the designer's choice. No version history – back up with *Level file → Copy*.

### Local storage keys

`hexgrove.level` (solo level), `hexgrove.save` (solo progress), `hexgrove.cloud` (optional local Firebase config), `hexgrove.snd|music|sfx|invS|invP` (settings), `hexgrove.level.v1backup`. The racer uses `hexwind.*`.

## Working with Claude on this repository

- **GitHub connection:** the Claude GitHub App is installed on this repository only (*Only select repositories*). Claude can push here; other repositories are read-only (verified 2026-11-29). Pushes to `main` go live via GitHub Pages within a couple of minutes. No pull requests needed: commit to `main`, but ask the designer in the chat for permission before each commit and push.
- **Claude's sandbox has no general internet:** it cannot reach unpkg, PeerJS's broker or Firebase, and cannot see the 3D view. Tests run in headless Chrome (Playwright) against a test copy of the page where:
  - `three` is mapped to `tools/test/three-stub.js` (just enough of Three.js for the game logic to run),
  - PeerJS is replaced by `tools/test/fakepeer.js` (a BroadcastChannel broker, so two tabs can play together),
  - Firestore calls are intercepted with Playwright's `route` and kept in memory,
  - a debug hook `window.__t = {me, physics, questTick, W, prog, NET, level, ...}` is injected after `let mode='menu';` (never in the real file).
- **Test suite** in `tools/test/suite/` (Node + Playwright): `harness.js` builds the test copy; run e.g. `node tools/test/suite/t_trees.js`. Suites: `t_all` (host loss and takeover, 6 cases), `t_fly` + `t_ceil` (bot flights, rock collision), `t_layers` (islands + layer picker), `t_groups` (multi-select, groups), `t_statues` + `t_stnet` + `t_awake` (named witches, seed spending, online wake, awake look), `t_trees` + `t_ch1` (trees, clouds, sparks, Listen, chapter end), `t_story` (story graph, witch lines from the level). Each prints PASS/FAIL. Run them all before pushing.
- **Bot flights** drive `physics()` directly with scripted inputs to check that every quest is solvable as designed (e.g. high jump only with full speed, slow jump fails, bird runner beats the bird). Re-run them after changing physics or the default level.
- Visual look and feel must be checked by the designer on a real device.

## Hexwind Rally (`index.html`)

Racing prototype: hub of 14 rings over a low-poly forest, 3 laps, ground-hugging speed boost, obstacles stun, tilt steering, PeerJS lobby with 4-letter codes (host-authoritative race state), synthesized music. Not developed further.

## Open points / ideas

- **State after the 2026-11-29 session:** host takeover, island undersides with solid rock, ground layers (floating islands) with base heights and a layer picker, multi-select and groups, named stone witches with seed amounts (spent on waking) and an awakened look, trees with witch lists, void clouds, sparks and *Listen* are all live. Not yet checked on a real device: the look of undersides, awake statues, clouds and sparks, and the touch use of *Select*.
- Playtest: the seed-1 gap jump now needs take-off speed ~15 (the old "lift onto the top" helper is gone).
- Computer witches move by scripted easing and can pass through islands and rock.
- Editor: heights shown on the map are relative to the layer base; the 2D colours ignore the base. A side slice view was discussed and skipped.
- The claude.ai design doc ("Hexwind: Storyteller grove design") predates this session; NOTES.md is the up-to-date source.
- **2026-11-30:** story graph in the editor; stone witches' wake-up lines moved into the level (`statue.story`); chapter-one seeds tagged `for Wren`.
- Area pattern still to build: colour/fog/music returning per area, witch skill rewards, a tree's spread-out environment changes.

- Playtest chapter one with friends; tune timings (bird 6.5 s, jump distances) from real play.
- Heat map: a *measured* layer (where players actually interact) was planned; only the planned purpose layer exists.
- Next region: Meadow downs (sheep-like animals) – reuse speed/take-off and zones, add one new mechanic at most.
- Streams, leaf throw, birds making streams: saved for later regions.
- RPG/progression layer postponed.
- Possible: TURN relay if friends on strict mobile networks can't connect; world version history.
