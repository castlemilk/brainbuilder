# Interactive learning games

The learning workspace includes three curated labs. Binary search asks the learner to inspect the midpoint and narrow a sorted interval over three targets. Stack puzzles require building the requested stack using push and top-only pop. The water-cycle lab connects warming, cooling, rainfall, and collection to changes in water's phase and location. The water scene is a simplified teaching model.

All three use `packages/learning-model/src/interactive-labs.ts` for deterministic rules, feedback, hints, reset, and completion. Web uses `InteractiveLab.tsx` with a lazy Three.js scene and anime.js transitions. The native app uses `NativeInteractiveLab.tsx` with Pressable controls and React Native Animated for these three labs. The same rule state determines both results.

## Factor fort

Open **Play → Quick games → Factor fort** on web or mobile. To play locally, run `npm run dev:web` from the repository root and open [Factor fort](http://127.0.0.1:5173/play?game=fort). This standalone game awards no course credit.

Open **Islands and wave builder** to compare the roads and tower sites on **Tidemark Isle**, **Foxglove Bay** and **Tern Narrows**. Starting a new run replaces the current one.

- **Campaign** gives you five lives and five waves. An ordinary slime that reaches the fort costs one life. The king carries 105 and costs five lives. **Retry wave** restores your resources and towers from the start of the wave.
- **Wave builder** accepts 1–12 whole numbers from 2 to 99, separated by commas or spaces. Each must be divisible by 2, 3, 5 or 7. Try `6, 9, 12, 15` and compare the lists for towers 2 and 3. Choose **Use wave** to play the single wave and **Edit wave** after the result to change it.

Select a crystal to highlight its multiples, then tap a **+** site to build. A tower on a bend can keep slimes in range while it recharges. Select a tower to inspect its reach, upgrade it or sell it. During a wave, tap a slime to cast a spell. A wrong factor preserves the charge. Pause and step ahead half a second at a time to study a hit.

Before a wave, pick a crystal and tap a number in the queue or one of the slimes on the road. A practice cast shows the multiplication or the remainder and costs no gold or spell charge.

In 3D, drag to orbit and pinch or scroll to zoom. **Trail cam** follows the lead slime. Select a tower for a close orbit, then close its controls to follow the slimes again. **Island view** returns overhead. The crosshair resets the camera. Switch between **Sunset** and **Daylight** to change the lighting.

The [simulation](../packages/learning-model/src/fort-battle.ts) advances at 20 ticks per game second. Range checks and the Three.js scene share the same road. Web and Expo DOM run the same [game](../apps/web/src/games/fort/FortGame.tsx) with keyboard-accessible buttons. Without WebGL the game uses a tactical map. Losing the graphics context pauses a running wave. See the [game art guide](../game-art/README.md) for the `fort`, `jellies` and `spires` Blender packs and their named pivots.

## Integration

`labForLesson` selects a lab only for the choice slot of an explicitly registered lesson ID. Each completed lab contributes one boolean result to the existing three-game lesson. Hints and mistakes make that result guided practice, and reset retains that evidence. The final continuation is guarded against duplicate commits.

Generic order and match games keep the existing import schema and evaluation. Web adds draggable sequence tiles and drawn connections, with equivalent tap and keyboard controls. Native retains its accessible generic controls. Unregistered imported lessons remain playable through the generic game types.

To add a lab, define its concept, legal actions, misconception feedback, completion rule, and authored rounds in the shared model. Add explicit routing, web and native adapters, and behavioral tests. If imported scenarios need new data, extend validation deliberately instead of selecting a specialized simulation from topic keywords. The reusable `interactive-learning-games` Codex skill contains the workflow and rendering references.

## Interaction and rendering

Three.js raycasting maps canvas coordinates to shared semantic actions. Persistent scene objects are updated after an accepted move; animation never evaluates answers. Motion renders on demand, honors reduced-motion preferences, and releases its renderer, geometry, materials, textures, observers, and listeners on disposal. Failed scene loading, unavailable WebGL, and context loss retain the DOM game controls.

Pointer dragging uses explicit grips, capture, a movement threshold, and cancellation without committing. Sequence tiles can also be placed, removed, and moved earlier/later with buttons. Connections can be made by selecting a concept and its meaning; reassigning a meaning removes its previous association. Final evaluation remains in the lesson player.

## Verification

- `npm run test -w packages/learning-model`: rule invariants, complete strategies, invalid moves, and scoring evidence.
- `npm run test -w apps/web`: complete game journeys, direct manipulation, focus, duplicate continuation, fallback, and scene lifecycle. Scene tests use the real Three.js raycaster and transforms with a mocked GPU renderer.
- `npm run test -w apps/mobile`: native control journeys alongside existing native regression tests.
- `npm run build:site` and `npm run build -w apps/mobile`: production web, iOS, and Android exports. Native export is not an App Store release.

Check the island in a WebGL browser and on physical devices in both orientations. Automated rule and component tests cannot verify lighting, framing or touch comfort.
