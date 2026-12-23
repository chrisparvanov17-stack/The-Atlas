Recordings of the sentences in the game, made by a computer with the Supertonic 3 voices from Supertone Inc.
(https://huggingface.co/Supertone/supertonic-3). One folder for each character; `n` is the narrator.

Licence of the voice model: BigScience Open RAIL-M. It is free to use, also in public and paid products, and Supertone
claims no rights in the recordings. It asks two things that matter here:
- people must be told that the voices are machine-made (the game says so next to the "Глас" switch in the settings);
- the voices must not be used to imitate a real person, to mislead or to harm anyone.

Which character has which voice: `CAST` in nikol-voice.js. To add new sentences: run tools/voice/collect.js, then
tools/voice/record.py, then raise `V` in nikol-voice.js.

The voices are switched off for now: see `ON` in `nikol-voice.js`. The recordings are kept.
