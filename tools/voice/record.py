"""Records the sentences from collect.js with the Supertonic 3 voices into assets/voice/bg/<voice>.
Needs: pip install supertonic, ffmpeg. The voice model downloads itself the first time.
Run: python3 tools/voice/record.py sentences.json     Existing recordings are kept; unused ones are removed.
After changing a character's row in CAST (nikol-voice.js), delete that character's folder first."""
import json, os, pathlib, re, subprocess, sys, zlib
from multiprocessing import Pool

ROOT = pathlib.Path(__file__).resolve().parents[2]
OUT = ROOT / "assets/voice/bg"
RATE = 24000
tts = cast = None

ONES = "нула един два три четири пет шест седем осем девет десет единадесет дванадесет тринадесет четиринадесет петнадесет шестнадесет седемнадесет осемнадесет деветнадесет".split()
TENS = "- - двадесет тридесет четиридесет петдесет шестдесет седемдесет осемдесет деветдесет".split()
HUNDREDS = "- сто двеста триста четиристотин петстотин шестстотин седемстотин осемстотин деветстотин".split()


def number(n, fem=False):
    """The number in words; fem: for feminine and neuter words (две руни, but два метра)."""
    if n < 20:
        return "две" if fem and n == 2 else ONES[n]
    if n < 100:
        return TENS[n // 10] + (" и " + number(n % 10, fem) if n % 10 else "")
    if n < 1000:
        r = n % 100
        return HUNDREDS[n // 100] + ((" " if r > 20 and r % 10 else " и ") + number(r, fem) if r else "")
    for size, one, many, f in ((10**9, "един милиард", "милиарда", False), (10**6, "един милион", "милиона", False), (1000, "хиляда", "хиляди", True)):
        if n >= size:
            r = n % size
            head = one if n // size == 1 else number(n // size, f) + " " + many
            return head + ((" и " if r < 20 or r % 100 == 0 or (r < 100 and r % 10 == 0) else " ") + number(r, fem) if r else "")


def spoken(t):
    t = re.sub("[„“”«»()]", "", t).replace("ѝ", "и").replace("–", ",").replace("—", ",")
    t = re.sub(r"\s+,", ",", t)
    for a, b in (("2-ките", "двойките"), ("3-ките", "тройките"), ("5-ците", "петиците")):
        t = t.replace(a, b)
    t = re.sub(r"(\d+)-те(?![а-я])", lambda m: number(int(m[1])) + "те", t)
    t = re.sub(r"(\d+)[,.](\d+)", lambda m: number(int(m[1])) + " цяло и " + number(int(m[2])), t)
    # a feminine word in the plural ends in -и (руни, монети); after a number the masculine ones end in -а (метра)
    return re.sub(r"\d+(?=(\s+[а-я]+)?)", lambda m: number(int(m[0]), bool(m[1] and m[1].endswith("и"))), t)


def start(c):
    global tts, cast
    os.sched_setaffinity(0, {sorted(os.sched_getaffinity(0))[os.getpid() % os.cpu_count()]})  # one core for each worker
    from supertonic import TTS
    tts, cast = TTS(auto_download=True, intra_op_num_threads=1, inter_op_num_threads=1), c


def record(it):
    import numpy as np
    _, preset, pitch, speed = cast[it["v"]]
    np.random.seed(zlib.crc32((it["v"] + it["k"]).encode()))
    t = spoken(it["t"]) if it["l"] == "bg" else it["t"]
    wav, dur = tts.synthesize(t, voice_style=tts.get_voice_style(voice_name=preset), lang=it["l"], speed=speed * .98)
    w = wav[0][: int(dur[0] * tts.sample_rate)]
    loud = np.flatnonzero(np.abs(w) > .01)
    w = w[max(0, loud[0] - 1500): loud[-1] + 4000]
    w = np.clip(w * min(.1 / np.sqrt((w[np.abs(w) > .01] ** 2).mean()), .97 / np.abs(w).max()), -1, 1)
    # the pitch moves together with the size of the voice, the length stays
    f = f"asetrate={round(tts.sample_rate * pitch)},aresample={RATE},atempo={1 / pitch:.4f}"
    d = OUT / it["v"]
    d.mkdir(parents=True, exist_ok=True)
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "f32le", "-ar", str(tts.sample_rate), "-ac", "1", "-i", "-", "-af", f,
                    "-b:a", "40k", str(d / (it["k"] + ".mp3"))], input=w.astype("float32").tobytes(), check=True)


if __name__ == "__main__":
    items = json.load(open(sys.argv[1], encoding="utf8"))
    js = "const w={};w.window=w;require('vm').runInNewContext(require('fs').readFileSync('nikol-voice.js','utf8'),w);console.log(JSON.stringify(Object.values(w.nkVoice.CAST)))"
    c = {r[0]: r for r in json.loads(subprocess.run(["node", "-e", js], cwd=ROOT, capture_output=True, check=True).stdout)}
    OUT.mkdir(parents=True, exist_ok=True)
    todo = [i for i in items if not (OUT / i["v"] / (i["k"] + ".mp3")).exists()]
    with Pool(os.cpu_count(), start, (c,)) as p:
        for n, _ in enumerate(p.imap_unordered(record, todo, 4), 1):
            if n % 100 == 0:
                print(n, "of", len(todo), flush=True)
    keep = {}
    for i in items:
        keep.setdefault(i["v"], []).append(i["k"])
    for f in OUT.rglob("*.mp3"):
        if f.stem not in keep.get(f.parent.name, []):
            f.unlink()
    json.dump({v: sorted(k) for v, k in sorted(keep.items())}, open(OUT / "list.json", "w"), separators=(",", ":"))
    print(len(items), "sentences,", sum(f.stat().st_size for f in OUT.rglob("*.mp3")) // 1024, "KB")
