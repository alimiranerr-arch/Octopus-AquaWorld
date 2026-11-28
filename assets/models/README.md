# OCTOPUS AquaWorld — 3D creature assets

The game uses a hybrid model loader:

- It loads selected high-detail CC0 GLB models from the model provider's CDN (goldfish, clownfish, great white shark, common octopus and green sea turtle).
- It uses local `assets/models/<species-id>.glb` files when supplied for other species.
- If a model is unavailable or fails to load, the detailed procedural fish remains visible as a fallback.

## External model sources

The following models are published by Mint under CC0 1.0 Universal. The GLB files contain their own PBR textures.

| Game ID | Model | Source |
| --- | --- | --- |
| `gold` | Goldfish | https://mint.gg/free-3d-models/goldfish |
| `clown` | Clownfish | https://mint.gg/free-3d-models/clownfish |
| `shark` | Great White Shark | https://mint.gg/free-3d-models/great-white-shark |
| `octopus` | Common Octopus | https://mint.gg/free-3d-models/common-octopus |
| `turtle` | Green Sea Turtle | https://mint.gg/free-3d-models/green-sea-turtle |

CC0 1.0 permits reuse, modification and redistribution, including commercial use, without attribution. The models are static meshes; the game animates their swimming motion at runtime.

## Local model IDs

For additional species, place optimized Blender exports in this folder using these exact filenames:

- `gold.glb`
- `clown.glb`
- `betta.glb`
- `seahorse.glb`
- `axolotl.glb`
- `octopus.glb`
- `ray.glb`
- `shark.glb`
- `turtle.glb`
- `jelly.glb`
- `dragon.glb`
- `crystal.glb`

## Export standard

- Export from Blender as glTF Binary (.glb).
- Face the creature's head toward local +Z (the runtime rotates downloaded models to the aquarium's +X swim direction).
- Keep the origin near the body center and apply object transforms.
- Include embedded PBR textures (Base Color, Roughness, Metallic, Normal where used).
- Keep mesh density and texture sizes suitable for mobile browsers.
- Include looping actions in the GLB when available. The runtime automatically plays imported animation clips.

