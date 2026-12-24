# The hero maker
Builds every realistic person of game 2 with Blender as a Python module (`pip install bpy scipy pillow`).

- `cast.py`: who is who (face, colours, clothes, weapon). Start here to add or change someone.
- `satin.py` (and `satin_out.py`): the pink satin ruffle dress, hero `satin`. Built straight on the women's body: `python satin.py`, then `pack.py /tmp/h ../../assets/real satin`. The skirt has its own ten bones, moved by `skirt()` in nikol-real.js.
- `kit.py`: the wardrobe. `paint.py`: cloth, leather and metal. `skin.py`: faces, hair, fur.
- `fit.py`: puts any head on one shared body for men and one for women. `make.py <name>`: builds one person.
- `moves.py m|f`: the shared movements. `b.sh <names>`: several people, three at a time.

Bodies, faces and recorded movements: Microsoft Rocketbox (MIT), cloned next to this repository. Paths in the scripts
point to `/home/user/hero3d/mk` and `/home/user/microsoft`, and the results land in `/tmp/h`.
