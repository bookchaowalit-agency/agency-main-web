"""Step 2 of 2: turns every public/ar/<id>.png into an AR Quick Look model public/ar/<id>.usdz.

A 1 m x 0.625 m card stands upright on the floor (Quick Look places it on a horizontal surface), lit by
its own picture (emission) so it reads the same in any room. Run from the repository root:
    blender -b --python scripts/ar-cards/make-usdz.py
"""
import json
from pathlib import Path

import bpy

ROOT = Path.cwd()
OUT = ROOT / "public" / "ar"
WIDTH, HEIGHT = 1.0, 0.625

for card in json.loads((OUT / "cards.json").read_text())["cards"]:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.mesh.primitive_plane_add(size=1)
    plane = bpy.context.active_object
    plane.name = card["id"].replace("-", "_")
    plane.scale = (WIDTH, HEIGHT, 1)
    plane.rotation_euler = (1.5707963, 0, 0)  # stand up, facing the viewer (-Y in Blender)
    plane.location = (0, 0, HEIGHT / 2)
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)

    material = bpy.data.materials.new(name="card")
    material.use_nodes = True
    nodes = material.node_tree.nodes
    bsdf = nodes["Principled BSDF"]
    image = nodes.new("ShaderNodeTexImage")
    image.image = bpy.data.images.load(str(OUT / f"{card['id']}.png"))
    links = material.node_tree.links
    links.new(image.outputs["Color"], bsdf.inputs["Base Color"])
    links.new(image.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Emission Strength"].default_value = 1.0
    bsdf.inputs["Roughness"].default_value = 1.0
    plane.data.materials.append(material)

    # Quick Look expects Y-up, metres.
    bpy.ops.wm.usd_export(
        filepath=str(OUT / f"{card['id']}.usdz"),
        export_materials=True,
        selected_objects_only=False,
        convert_orientation=True,
        export_global_forward_selection="NEGATIVE_Z",
        export_global_up_selection="Y",
    )
    print("wrote", card["id"])
