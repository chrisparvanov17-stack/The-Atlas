# The horse maker
1. `python horse.py snow` and `python horse.py amber`: sculpts, paints and bakes one coat each into `/tmp/h` (Blender as a Python module: `pip install bpy scipy scikit-image pillow`). Uses the clay of `../real-beasts`.
2. `python rig.py`: bones, mane and tail; writes `assets/beasts/horse.glb`, `horse_snow.webp` and `horse_amber.webp`.

A new coat needs a painter and a cloth in `horse.py`, its name in `rig.py`, a line in `HORSES` (nikol-horse.js), an owner in `HORSEOF` (nikol-game.js) and a picture `assets/ui/it_m_<id>.webp`.
