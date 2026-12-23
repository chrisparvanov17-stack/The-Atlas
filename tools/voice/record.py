"""Records the sentences from collect.js with a Piper voice into assets/voice/bg (needs: pip install piper-tts, ffmpeg).
Run: python3 tools/voice/record.py sentences.json voice.onnx     Existing recordings are kept; unused ones are removed."""
import io, json, pathlib, subprocess, sys, wave
from piper import PiperVoice

items = json.load(open(sys.argv[1], encoding="utf8"))
voice = PiperVoice.load(sys.argv[2])
out = pathlib.Path(__file__).resolve().parents[2] / "assets/voice/bg"
out.mkdir(parents=True, exist_ok=True)
for it in items:
    f = out / (it["k"] + ".mp3")
    if f.exists():
        continue
    b = io.BytesIO()
    with wave.open(b, "wb") as w:
        voice.synthesize_wav(it["t"], w)
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", "-", "-af", "loudnorm=I=-18:TP=-2,aresample=22050",
                    "-ac", "1", "-b:a", "32k", str(f)], input=b.getvalue(), check=True)
keep = {i["k"] for i in items}
for f in out.glob("*.mp3"):
    if f.stem not in keep:
        f.unlink()
json.dump(sorted(keep), open(out / "list.json", "w"), separators=(",", ":"))
print(len(keep), "sentences,", sum(f.stat().st_size for f in out.glob("*.mp3")) // 1024, "KB")
