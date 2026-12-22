# Exploration worlds

The exploration worlds are small, deterministic concept environments. Their
state lives in `packages/learning-model/src/exploration-worlds.ts`; the web and
native surfaces dispatch the same `WorldAction` values and render the resulting
`WorldState` and `WorldView`. A renderer can show a 3D board, a flat map, or
only semantic controls without changing what counts as learning.

## Contract

`WorldId` is currently `"watershed" | "network"`. `explorationWorlds` contains
the title, subject, objective, artwork key, station descriptions, and bounded
`[x, y, z]` coordinates for each world. Coordinates are presentation data: the
rules identify stations by their stable string IDs.

`createWorld(id)` returns a serializable state. `actOnWorld(state, action)` is a
pure transition function, and `worldView(state)` supplies the prompt, current
readout, semantic action buttons, progress, total, takeaway, and current
mission completion flag. `worldConnections(state)` supplies process or bridge
edges for a map. `worldUnassisted(state)` is true only after the final mission
has completed with no hint and no evaluated mistake.

Station selection is inspection. It never increments moves, mistakes, route,
or water progress. Water processes operate on the water's current route
endpoint, so inspecting a different station does not make the next process
illegal. Network travel is legal only across an open adjacent bridge; route
cost is the exact sum of its edge weights. `undo-route` removes one accepted
bridge so a learner can recover from a legal but suboptimal route. Reaching the
destination with a higher cost explains the cheaper open route and keeps the
mission active.

Hints and mistakes are evidence of guided practice. `reset` restores the
current mission's starting station and route while preserving that evidence.
`next` advances only after the current mission is solved. After the final
mission, concept actions are frozen; inspection remains available so a learner
can still revisit station descriptions. Selecting or inspecting a station can
never complete a mission.

## Authored worlds

The watershed has two deliberately scoped missions. The first follows one
possible surface route: evaporation, condensation, precipitation, and surface
runoff. The second starts at a cloud and models precipitation, infiltration
into soil, and groundwater storage. Infiltration and runoff are both real
pathways; the branch challenge asks the learner to distinguish the mission's
target pathway rather than label the other process scientifically wrong.

The network has six stations and positive weighted bridges. In mission one,
`Harbor → Wetland → Ridge → Observatory` costs 7, while the two-hop
`Harbor → Market → Observatory` route costs 10. Mission two closes the
`Ridge–Observatory` bridge and recomputes the legal least-cost path, making
`Harbor → Pine pass → Observatory` cost 9. The rules calculate the answer with
a small deterministic Dijkstra pass rather than hard-coding a completion flag.

## Native adapter

`apps/mobile/src/worlds/NativeExplorationWorld.tsx` exposes
`NativeExplorationWorld({ worldId, onBack })` and
`NativeWorldsGallery({ onSelect })`; `apps/mobile/src/worlds/index.ts` re-exports
them for the mobile entrypoint. The adapter uses station Pressables, a map and
station list, route and bridge readouts, visible action buttons, accessibility
announcements, dynamic text sizing, dark-mode colors, and 48px action targets.
It has no rendering dependency on WebGL. The map is supplemental; the station
list and semantic actions carry the complete interaction.

The shipped web adapter lives in
`apps/web/src/worlds/ExplorationWorld.tsx`, with the lazy, demand-rendered
Three.js scene in `apps/web/src/worlds/WorldDiorama.tsx`. The web route is
available at `/play?world=watershed` and `/play?world=network`. Camera controls,
reduced-motion handling, and an equivalent DOM map/action path keep the world
playable when the scene is unavailable.

## Discovery-lab presentation

The game interface uses a compact navy/cyan lab presentation. The scene should
communicate the model: station silhouettes express their role, a distinct
marker follows the accepted route, selected stations remain separate from the
current location, and closed bridges are visibly interrupted. Selection exposes
a contextual travel action only when the destination has an open bridge from
the current station. Render that action once, with its cost; the remaining
semantic actions provide an equivalent path without the canvas.

Map controls collapse on small screens. Touch scrolling stays enabled until the
learner explicitly enables rotation. Reference stations and all connections are
secondary to the mission. Native uses a wrapping station grid with no overlapping touch targets, supports the same
inspection/travel pattern and lets React Native apply the preferred text size
once. Native has a semantic map, not a Three.js rendering dependency.

Authored local meshes are intentional and reusable. Keep material and geometry
ownership explicit, cap pixel ratio on phones, and animate accepted transitions
on demand. Any optional sound starts muted and must be enabled through a user
gesture; sound never supplies the only feedback. Validate active desktop and
phone states, wrong choices, route recovery, mission changes, context loss, and
renderer cleanup before adding more worlds. The current verification record is
`artifacts/final-evidence.md`.

## Sources and scope

The water wording follows the U.S. Geological Survey's [Water Cycle overview](https://www.usgs.gov/water-science-school/water-cycle),
which describes evaporation, condensation, precipitation, infiltration,
groundwater, runoff, and storage as connected parts of a cycle. The [USGS
Water Cycle diagram](https://www.usgs.gov/media/images/water-cycle) is useful
for checking that storage pools and movement pathways are distinct. USGS also
notes that the water cycle has no single beginning or ending in [Where does the
water cycle begin?](https://water.usgs.gov/edu/activity-watercyclebegin.html).
This game simplifies those processes into two explicit local routes; it does
not model rates, volumes, groundwater flow, weather, or a complete watershed.

The network mechanic is grounded in E. W. Dijkstra's original paper, [A note
on two problems in connexion with graphs](https://doi.org/10.1007/BF01386390),
published in *Numerische Mathematik* in 1959. The game assumes non-negative
bridge costs and evaluates a single start-to-goal route under the currently
open edges. It does not teach negative-weight graphs, heuristics, or production
routing.

## Adding a future world

1. Add a new `WorldId` and a complete `WorldDefinition` with stable station IDs,
   descriptions, artwork, and coordinates within the shared map bounds.
2. Define authored mission data with an explicit start, legal transitions,
   completion condition, and explanation for an incorrect but plausible move.
3. Extend `createWorld`, `actOnWorld`, `worldView`, and `worldConnections` in the
   same model file. Keep selection, hints, resets, scoring evidence, and
   completion independent from animation or a renderer.
4. Add model tests for a valid unassisted path, an incorrect recoverable move,
   selection that does not score, reset evidence, terminal behavior, and any
   topology or cost change.
5. Add every platform adapter only after the model path is playable. Each
   adapter should consume the same action IDs and keep an equivalent text
   control path, including a useful fallback when rich rendering is unavailable.

Run the focused checks with:

```sh
npx vitest run packages/learning-model/src/exploration-worlds.test.ts
npm test -w apps/mobile -- --runInBand src/worlds/NativeExplorationWorld.test.tsx
npm run typecheck -w apps/mobile
```
