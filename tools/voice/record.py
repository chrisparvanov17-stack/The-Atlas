"""Records the sentences from collect.js with a Piper voice into assets/voice/bg (needs: pip install piper-tts, ffmpeg).
Run: python3 tools/voice/record.py sentences.json voice.onnx     Existing recordings are kept; unused ones are removed."""
import io, json, os, pathlib, subprocess, sys, wave
from multiprocessing import Pool

OUT = pathlib.Path(__file__).resolve().parents[2] / "assets/voice/bg"
voice = None


def start(model):
    global voice
    # one processor core for each worker: many short sentences go faster that way
    if hasattr(os, "sched_setaffinity"):
        cores = sorted(os.sched_getaffinity(0))
        os.sched_setaffinity(0, {cores[os.getpid() % len(cores)]})
    from piper_tts import PiperVoice
    voice = PiperVoice.load(model)


def record(it):
    from piper_tts import SynthesisConfig
    b = io.BytesIO()
    with wave.open(b, "wb") as w:
        voice.synthesize_wav(it["t"], w, SynthesisConfig(length_scale=1.2))  # slower, so children can follow
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", "-", "-ac", "1", "-b:a", "32k",
                    str(OUT / (it["k"] + ".mp3"))], input=b.getvalue(), check=True)


if __name__ == "__main__":
    items = json.load(open(sys.argv[1], encoding="utf8"))
    if not os.path.exists(sys.argv[2]):
        sys.exit("No voice model at " + sys.argv[2])
    OUT.mkdir(parents=True, exist_ok=True)
    todo = [i for i in items if not (OUT / (i["k"] + ".mp3")).exists()]
    with Pool(os.cpu_count(), start, (sys.argv[2],)) as p:
        for _ in p.imap_unordered(record, todo, 8):
            pass
    keep = {i["k"] for i in items}
    for f in OUT.glob("*.mp3"):
        if f.stem not in keep:
            f.unlink()
    json.dump(sorted(keep), open(OUT / "list.json", "w"), separators=(",", ":"))
    print(len(keep), "sentences,", sum(f.stat().st_size for f in OUT.glob("*.mp3")) // 1024, "KB")
