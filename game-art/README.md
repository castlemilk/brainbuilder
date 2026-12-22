# Game art

Factor fort uses three Blender packs for 13 models. Three.js builds the terrain, road, water and spell effects and animates the named parts. The simulation decides hits using world coordinates.

## Open locally

Run `npm run art:view` from the repository root, then open a viewer link below. Drag to orbit and pinch or scroll to zoom. Use **Animation** where available to check pivots, **Spin** to inspect the silhouette and **Wireframe** to check the mesh.

| Viewer | Blender source | Models | Named parts |
| --- | --- | --- | --- |
| [Island](http://127.0.0.1:5175/viewer/?pack=fort&model=mill) | [fort.blend](fort/fort.blend) | `keep`, `gate`, `tower`, `mill`, `boat` | Gate `vortex`, tower `inlay`, mill `sails` |
| [Characters](http://127.0.0.1:5175/viewer/?pack=jellies&model=sprout) | [jellies.blend](jellies/jellies.blend) | `sprout`, `scout`, `wing`, `monarch` | `<model>-eyes` for blinking and `<model>-crest` for sway |
| [Towers](http://127.0.0.1:5175/viewer/?pack=spires&model=twin) | [spires.blend](spires/spires.blend) | Level 2 towers `twin` (2), `lunar` (3), `solar` (5), `ember` (7) | `<model>-crystal` for rotation and lift |

To see the models in play, run `npm run dev:web` in a second terminal and open [Factor fort](http://127.0.0.1:5173/play?game=fort). Use **Islands and wave builder** to change routes or try specific slime numbers. In **Trail cam**, select a tower to orbit it up close. Compare **Sunset** with **Daylight**.

## Edit an existing model

1. Open the pack’s Blender source. Keep each model’s ground-level Empty, mesh names and pivot origins intact. Use Edit Mode to change shapes and Vertex Paint to edit the active colour attribute. Save the scene.
2. Run `npm run art:export -- fort`, substituting `jellies` or `spires` for the other packs. The exporter replaces the runtime GLB only after validation. To export a separate copy, run `npm run art:export -- fort path/to/copy.blend`.
3. Reload the viewer and game. Check both camera views, phone portrait layout, a paused wave and reduced motion.

The Blender executable comes from `BLENDER_BIN`, the standard macOS application location or `blender` on PATH. The export was tested with Blender 5.3.1. Playing, inspecting and validating an existing pack require no Blender installation.

## Generate a pack from code

`npm run art:build -- fort` runs the Python recipes, writes the GLB and creates an editable Blender scene. If `fort.blend` already exists, the generated copy goes to `fort.generated.blend`. The command still replaces **fort.glb** with the recipe version after validation. Use **art:export** to publish manual changes from the editable scene back to the local game.

To add a new pack, create a directory with a short lowercase name under `game-art/`. Add a `pack.json` like this one for a pack called `harbour`.

```json
{
  "name": "Harbour",
  "maxBytes": 120000,
  "models": {
    "beacon": {
      "label": "Harbour light",
      "recipe": "coast.beacon",
      "triangles": 1200,
      "parts": ["lantern"]
    }
  }
}
```

Add `game-art/harbour/coast.py` with this recipe.

```python
from kit import box, drum, part

def beacon():
    drum((0, 0, .6), .42, .28, 1.2, 0xFFDCAB)
    with part("lantern", (0, 0, 1.4)):
        box((0, 0, 1.4), (.5, .45, .4), 0xFFC344, bevel=.04)
        drum((0, 0, 1.7), .4, 0, .2, 0x156B70)
```

Run `npm run art:build -- harbour` and open `/viewer/?pack=harbour&model=beacon` on the viewer server. For a manually modelled pack, supply `harbour.blend` and use `art:export`. A recipe is only required for `art:build`.

## Art contract

| Property | Convention |
| --- | --- |
| Scale and axes | One Blender metre equals one world unit. Z is up, the front faces −Y, and ground is at zero. glTF converts these to Y up and +Z forward. |
| Hierarchy | Use one top-level Empty per model. A child mesh named `<model>-body` holds static detail. Each named part is a separate child mesh with its origin at its pivot. Keep names unique throughout a pack. |
| Painting | Use an active vertex colour attribute. The kit accepts sRGB hex values and bakes the paint. The current exporter targets faceted, rigid meshes with no external textures, skins or animation tracks. |
| Motion | Use `part(name, pivot)` around moving pieces. Coordinates inside the block stay relative to the model origin. Rotate the named child in the game using elapsed time. |
| Performance | Set a byte limit per pack and triangle limits per model in the manifest. Group static details into one material and mesh. Check repeated objects at the largest wave size. |

Run `npm run art:check` for all packs or append `-- fort` to check one. It checks the hierarchy, named parts, vertex colours, index ranges, embedded buffers and budgets. Run `node --test scripts/game-art.test.mjs` for the command tests and `npm run test -w apps/web -- src/games` to exercise the packs, cameras and game.

## Use in a game

See [landmarks](../apps/web/src/games/fort/art.ts) and [slimes and towers](../apps/web/src/games/fort/actors.ts). Statically import the GLB and JSON manifest. Create a loader with `const load = artPack(manifest, url)`, then call `const instantiate = await load(signal)` when the scene opens. Each instance starts at the origin with its pivots intact. Keep procedural stand-ins until the pack loads, abort pending work on teardown and call `disposeObject` on removed instances.

The shared [engine modules](../apps/web/src/games/engine/) provide an overhead camera, a close orbit camera and a fixed-step simulation clock. Keep learning rules in the shared model and animation clocks separate from scoring. Vite emits a hashed GLB per pack for the web. Metro embeds the same bytes in the mobile DOM bundle for offline play. Commit the recipe or editable source, manifest and checked GLB together.
