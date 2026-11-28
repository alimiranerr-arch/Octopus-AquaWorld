# OCTOPUS AquaWorld — 3D creature assets

Place optimized Blender exports in this folder using the exact species IDs below:

- gold.glb
- clown.glb
- betta.glb
- seahorse.glb
- axolotl.glb
- octopus.glb
- ray.glb
- shark.glb
- turtle.glb
- jelly.glb
- dragon.glb
- crystal.glb

## Export standard

- Export from Blender as glTF Binary (.glb).
- Face the creature's head toward local +X; keep its origin near the body center.
- Apply object transforms before export.
- Include embedded PBR textures (Base Color, Roughness, Metallic, Normal where used).
- Keep mesh density and texture sizes suitable for mobile browsers.
- Include looping actions in the GLB when available. The runtime automatically plays all imported animation clips.
- Use one consistent photorealistic art direction, lighting response, and material quality across every creature.

The game automatically loads `./assets/models/<species-id>.glb`. If a model file is not present, the game keeps its procedural 3D fallback instead.
