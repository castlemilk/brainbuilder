"""Run inside Blender in background mode, via scripts/game-art.mjs."""
import importlib
import json
from pathlib import Path
import sys

import bpy

base = Path(__file__).resolve().parent
folder, output, source = sys.argv[sys.argv.index("--") + 1:]
folder, output = Path(folder), Path(output)
slug = folder.name
spec = json.loads((folder / "pack.json").read_text())
sys.path[:0] = [str(base), str(folder)]
import kit


def generate():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    paint = bpy.data.materials.new("Pigment")
    if not paint.use_nodes:
        paint.use_nodes = True
    paint.use_backface_culling = True
    nodes = paint.node_tree.nodes
    node = nodes.new("ShaderNodeVertexColor")
    node.layer_name = "Paint"
    node.location = (-320, 220)
    shader = nodes.get('Principled BSDF')
    shader.inputs["Roughness"].default_value = .76
    paint.node_tree.links.new(node.outputs["Color"], shader.inputs["Base Color"])
    mid = (len(spec['models']) - 1) * .5
    for i, (name, item) in enumerate(spec["models"].items()):
        module, function = item["recipe"].split(".")
        kit.model(name, getattr(importlib.import_module(module), function), paint, ((i - mid) * 4, 0, 0))
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type == 'VIEW_3D':
                space = area.spaces.active
                space.shading.color_type = 'VERTEX'
                space.shading.show_cavity = True
                space.overlay.show_extras = False
                space.region_3d.view_location = (0, 0, 1.3)
                space.region_3d.view_distance = 16
    bpy.ops.wm.save_as_mainfile(filepath=str(output / (slug + ".blend")), compress=True)


if source == "-":
    generate()
else:
    bpy.ops.wm.open_mainfile(filepath=source, load_ui=False)

# Only export the declared roots and their children. Cameras, lights and
# references can stay in the artist's scene outside these hierarchies.
bpy.ops.object.select_all(action='DESELECT')
for name in spec["models"]:
    root = bpy.context.scene.objects[name]
    if root.parent or root.type != 'EMPTY':
        raise ValueError(f"Expected a top-level Empty named {name}")
    for obj in [root, *root.children_recursive]:
        if obj.type not in {'MESH', 'EMPTY'}:
            raise ValueError(f"Unexpected {obj.type} in {name}")
        obj.select_set(True)

bpy.ops.export_scene.gltf(
    filepath=str(output / (slug + ".glb")), export_format="GLB",
    use_selection=True, export_apply=True, export_yup=True, export_animations=False,
    export_normals=False, export_texcoords=False, export_vertex_color="ACTIVE",
    export_materials="EXPORT", export_cameras=False, export_lights=False,
)
