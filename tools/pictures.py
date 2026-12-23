"""Turns the camera's photographs into the site's pictures: webp at every width a page asks for, and the close-ups on each system sheet.
python tools/pictures.py <folder of photographs> [parts] [design ...]"""
import json
import pathlib
import sys
from concurrent.futures import ProcessPoolExecutor

from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
RAVE = ("acid", "uv", "cyber", "club", "tee", "flyer", "laser", "ray", "kandi", "label")
FIRST = ("block", "toys", "altar", "over", "back")
LAYOUTS = ("layout-rack", "layout-pull-out", "layout-ramp", "layout-deck", "layout-crate")
GENRES = [g[0] for g in json.loads((ROOT / "designs.json").read_text(encoding="utf-8"))["genres"]]
ROWS = ("night", "hardcore", "versus", "options")
STEPS = ("glitch-psydub", "krushfunk", "techno", "dubstep", "jungle", "dnb-gabber")  # one genre for each step of difficulty
# Where the close-ups are, in pixels of a 1920 x 1080 screen: BUFF SQUAD on the menu, the open tape's name, and the part of a tape that shows how hard it is (from, to, as a share of its height).
TITLE = {"acid": (690, 18, 540, 300), "uv": (500, 20, 920, 200), "cyber": (110, 30, 1700, 300), "club": (40, 26, 1840, 260), "tee": (20, 30, 1870, 350), "flyer": (450, 10, 1020, 240), "laser": (30, 900, 860, 160), "ray": (660, 20, 1200, 215), "kandi": (400, 0, 1120, 172), "label": (30, 18, 1490, 240)}
WORD = {"acid": (580, 318, 582, 214), "uv": (585, 430, 590, 164), "cyber": (572, 452, 598, 150), "club": (580, 442, 584, 146), "tee": (680, 340, 420, 226), "flyer": (490, 356, 770, 184), "laser": (500, 378, 760, 150), "ray": (490, 398, 770, 158), "kandi": (566, 446, 610, 124), "label": (598, 440, 548, 118)}
HARD = {"acid": (0.10, 0.335), "uv": (0.09, 0.36), "cyber": (0.84, 1.0), "club": (0.48, 1.0), "tee": (0.79, 1.0)}


def save(im, d, name, widths=(), q=86):
    """Writes the picture and its smaller copies. Returns its line for sizes.json."""
    out = ROOT / "img" / d
    out.mkdir(parents=True, exist_ok=True)
    im.save(out / f"{name}.webp", quality=q, method=6)
    small = [w for w in widths if w < im.width]
    for w in small:
        im.resize((w, round(im.height * w / im.width)), Image.LANCZOS).save(out / f"{name}-{w}.webp", quality=84, method=6)
    return f"{d}/{name}", [im.width, im.height, small]


def crop(im, x, y, w, h, k=2):
    x0, y0 = max(0, round(x * k)), max(0, round(y * k))
    return im.crop((x0, y0, min(im.width, round((x + w) * k)), min(im.height, round((y + h) * k))))


def fit(im, w, h=10 ** 6):
    s = min(w / im.width, h / im.height, 1)
    return im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.LANCZOS) if s < 1 else im


def parts(d, raw):
    menu, genre = (Image.open(raw / f"{d}_{s}_x2.png").convert("RGB") for s in ("menu", "genre"))
    rows, tapes = (json.loads((raw / f"{d}_{s}_x2.json").read_text(encoding="utf-8")) for s in ("menu", "genre"))
    box = lambda b, m=0, n=None: (b["x"] - m, b["y"] - (m if n is None else n), b["w"] + 2 * m, b["h"] + 2 * (m if n is None else n))
    rest, big, t = rows["rows"], tapes["plan"]["big"], {x["id"]: x for x in tapes["plan"]["tapes"]}
    x, y, w, h = box(rest["night"], 14)
    more = max(0, w / 4.6 - h)  # a long thin row needs some of its surroundings
    yield save(fit(crop(menu, x, y - more / 2, w, h + more), 1100, 560), d, "part-lit")
    x, y, w, h = box(rest["versus"], *((40, 4) if d == "flyer" else (26,)))
    less = max(0, w - 4.8 * h)
    yield save(fit(crop(menu, x + less / 2, y, w - less, h), 900, 460), d, "part-rest")
    a, b = t["techno"], t["dubstep"]
    yield save(fit(crop(genre, a["x"] - 6, a["y"] - 54, b["x"] + b["w"] - a["x"] + 12, 330), 900, 560), d, "part-player")
    flag, tally = crop(genre, big["x"] + big["w"] / 2 - 200, big["y"] - 40, 400, 200), crop(genre, 1300, 12, 590, 90)
    tally = tally.resize((flag.width, round(tally.height * flag.width / tally.width)), Image.LANCZOS)
    both = Image.new("RGB", (flag.width, flag.height + tally.height + 16), (35, 35, 38))
    both.paste(tally, (0, 0))
    both.paste(flag, (0, tally.height + 16))
    yield save(fit(both, 900, 560), d, "part-voted")
    yield save(fit(crop(menu, *TITLE[d]), 1300, 420), d, "part-title")
    yield save(fit(crop(genre, *WORD[d]), 1300, 420), d, "part-word")
    a, b = t["krushfunk"], t["phonk"]
    yield save(fit(crop(genre, a["x"] - 4, a["y"] + a["h"] * 0.47, b["x"] + b["w"] - a["x"] + 8, a["h"] * 0.53 + 3), 1300, 480), d, "part-names")
    lo, hi = HARD.get(d, (0.86, 1.0))
    for n, g in enumerate(STEPS):
        b = t[g]  # a tape a player stands on is taller at the top, so measure from the foot
        full, foot = t["techno"]["h"], b["y"] + b["h"]
        yield save(crop(genre, b["x"] - 3, foot - full * (1 - lo), b["w"] + 6, full * (hi - lo) + 4), d, f"part-hard-{n}")
    for n, g in enumerate(("house", "uk-garage", "techno", "psytrance", "dnb-gabber")):
        yield save(fit(Image.open(ROOT / "mock" / "a" / f"{d}_{g}.webp"), 420), d, f"part-art-{n}", q=82)


def design(job):
    d, raw, only = job
    out = {}
    if only:
        return d, dict(parts(d, raw))
    if d.startswith("layout-"):  # the genre select's five layouts: only finished pictures of these are left
        for z, widths in (("tv", (480, 960)), ("side", (844,)), ("up", (390,))):
            k, v = save(Image.open(raw / f"{d}_{z}.jpg").convert("RGB"), d, f"genre-{z}", widths)
            out[k] = v
        return d, out
    jobs = [(f"menu_{r}", f"menu-{r}", (480, 960) if r == "night" else ()) for r in ROWS] + [(f"menu_{x}", f"menu-{x}", (960,)) for x in ("saved", "options-open")]
    jobs += [(f"open_{g}", f"genre-{g}", (480, 960) if g == "synthwave" else ()) for g in GENRES]
    jobs += [(f"{s}_{z}", f"{s}-{z}", widths) for s in ("menu", "genre") for z, widths in (("wide", (960,)), ("43", (768,)), ("side", (844,)), ("up", (390,)))]
    for name, to, widths in jobs:
        if (raw / f"{d}_{name}.png").exists():
            k, v = save(Image.open(raw / f"{d}_{name}.png").convert("RGB"), d, to, widths)
            out[k] = v
    if d in RAVE:
        out.update(parts(d, raw))
    return d, out


if __name__ == "__main__":
    raw = pathlib.Path(sys.argv[1])
    todo = sys.argv[2:] or [*RAVE, *FIRST, *LAYOUTS]
    only = todo[0] == "parts"  # just the close-ups
    todo = (todo[1:] or RAVE) if only else todo
    file = ROOT / "img" / "sizes.json"
    file.parent.mkdir(exist_ok=True)
    sizes = json.loads(file.read_text(encoding="utf-8")) if file.exists() else {}
    with ProcessPoolExecutor(5) as pool:
        for d, out in pool.map(design, [(d, raw, only) for d in todo]):
            sizes = {k: v for k, v in sizes.items() if only or not k.startswith(d + "/")}
            sizes.update(out)
            print(d, len(out), "pictures", round(sum(f.stat().st_size for f in (ROOT / "img" / d).iterdir()) / 1e6, 1), "MB")
    file.write_text("{\n" + ",\n".join(f"{json.dumps(k)}: {json.dumps(v)}" for k, v in sorted(sizes.items())) + "\n}\n", encoding="utf-8", newline="\n")
