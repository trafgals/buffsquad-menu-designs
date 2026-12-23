"""Writes every page of the site and every token file from designs.json.   python tools/build.py"""
import html
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA = json.loads((ROOT / "designs.json").read_text(encoding="utf-8"))
SIZES = json.loads((ROOT / "img" / "sizes.json").read_text(encoding="utf-8"))
D = {d["id"]: d for d in DATA["designs"]}
ORDER = [i for g in DATA["groups"] for i in g["designs"]]
GENRES = {i: (name, bpm) for i, name, bpm in DATA["genres"]}
ROWS = dict(DATA["rows"])
HOME = "https://trafgals.github.io/buffsquad-menu-designs/"
STEPS = [("glitch-psydub", "Chill"), ("krushfunk", "Groove"), ("techno", "Driving"), ("dubstep", "Hard"), ("jungle", "Intense"), ("dnb-gabber", "Hyper")]
e = html.escape


def has_genre(d): return not d.get("short") or d.get("genre")


def luminance(hexa):
    v = [int(hexa[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    r, g, b = [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in v]
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def contrast(a, b):
    a, b = sorted((luminance(a), luminance(b)), reverse=True)
    return (a + 0.05) / (b + 0.05)


def ink_on(hexa): return "#000" if luminance(hexa) > 0.19 else "#fff"


def img(d, name, alt, up="", sizes="", cls="", lazy=True):
    """A picture with every width there is of it, so that a phone doesn't fetch the TV's."""
    k = f"{d}/{name}"
    w, h, small = SIZES[k]
    sets = ", ".join([f"{up}img/{k}-{s}.webp {s}w" for s in small] + [f"{up}img/{k}.webp {w}w"])
    src = f'{up}img/{k}-{small[-1]}.webp' if small else f"{up}img/{k}.webp"
    at = f' srcset="{sets}" sizes="{sizes}"' if small and sizes else ""
    return f'<img src="{src}"{at} width="{w}" height="{h}" alt="{e(alt, quote=True)}"{" class=" + chr(34) + cls + chr(34) if cls else ""}{" loading=" + chr(34) + "lazy" + chr(34) if lazy else ""} decoding="async">'


def page(title, text, body, up="", script="", picture="img/acid/menu-night.webp", path="", cls=""):
    js = f'\n<script type="module" src="{up}{script}"></script>' if script else ""
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)}</title>
<meta name="description" content="{e(text, quote=True)}">
<meta property="og:type" content="website">
<meta property="og:title" content="{e(title, quote=True)}">
<meta property="og:description" content="{e(text, quote=True)}">
<meta property="og:image" content="{HOME}{picture}">
<meta property="og:url" content="{HOME}{path}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="{up}icon.svg" type="image/svg+xml">
<link rel="stylesheet" href="{up}site.css">
</head>
<body{f' class="{cls}"' if cls else ''}>
{body}{js}
</body>
</html>
"""


FOOT = """<footer>
<p>Mockups for Buff Squad, December 2026. The people and textures were drawn with FLUX 3 klein, and the rest is drawn in code. Nobody pictured is a real person.</p>
<p><a href="{up}designs.json">All fifteen as data</a> · <a href="https://github.com/trafgals/buffsquad-menu-designs">Everything on GitHub</a></p>
</footer>"""

WHERE = {"tv": "on a TV", "side": "on a phone on its side", "up": "on an upright phone"}


def alt(d, screen, size="tv"):
    return f"{d['name']}: the {'main menu' if screen == 'menu' else 'genre select'} {WHERE[size]}"


def shot(d, screen, size, sizes, up="", lazy=True):
    first = "night" if screen == "menu" else "synthwave"
    name = f"{screen}-{first if size == 'tv' else size}"
    if f"{d['id']}/{name}" not in SIZES:
        return ""
    return (f'<a class="shot {size}" href="{up}img/{d["id"]}/{name}.webp" data-d="{d["id"]}" data-s="{screen}" data-z="{size}">'
            + img(d["id"], name, alt(d, screen, size), up, sizes, lazy=lazy) + "</a>")


def row(d, eager=False):
    both = has_genre(d)
    pictures = "".join(shot(d, s, z, "(max-width: 760px) 94vw, 47vw" if z != "up" else "(max-width: 760px) 46vw, 300px", lazy=not (eager and z == "tv"))
                       for s in (("menu", "genre") if both else ("menu",)) for z in ("tv", "side", "up"))
    years = f' <span class="years">{e(d["years"])}</span>' if d.get("years") else ""
    try_it = f'<a href="try/#{d["id"]}">Try it live</a>'
    return f"""<article class="design{'' if both else ' one'}" id="{d['slug']}">
<div class="head"><h3><a href="{d['slug']}/"><b>{d['n']}</b> {e(d['name'])}</a>{years}</h3><p>{e(d['line'])}</p>
<nav aria-label="{e(d['name'], quote=True)}"><a href="{d['slug']}/">{'More pictures' if d.get('short') else 'The whole system'}</a>{try_it}</nav></div>
<div class="pair">{pictures}</div>
<div class="weigh"><p><b>Good</b> {e(d['good'])}</p><p><b>Catch</b> {e(d['catch'])}</p></div>
</article>"""


def gallery():
    tiles = "".join(f'<li><a href="#{D[i]["slug"]}">{img(i, "menu-night", "", "", "(max-width: 760px) 46vw, 19vw", lazy=False)}<span><b>{D[i]["n"]}</b> {e(D[i]["name"])}</span></a></li>'
                    for g in DATA["groups"][:2] for i in g["designs"])
    groups = ""
    for n, g in enumerate(DATA["groups"]):
        groups += f'<section class="group" id="{g["id"]}"><div class="words"><h2>{e(g["title"])}</h2><p>{e(g["text"])}</p></div><div class="list">' + "\n".join(row(D[i], n == 0 and k == 0) for k, i in enumerate(g["designs"])) + "</div></section>\n"
    lay = DATA["layouts"]
    layouts = "".join(f'<li><a class="shot" href="img/{x["id"]}/genre-tv.webp" data-d="{x["id"]}" data-s="genre" data-z="tv">{img(x["id"], "genre-tv", x["name"] + ": a layout for the genre select", "", "(max-width: 760px) 94vw, 31vw")}</a><p><b>{e(x["name"])}</b>{" (" + e(x["note"]) + ")" if x.get("note") else ""}</p></li>' for x in lay["list"])
    body = f"""<header class="top">
<h1>Buff Squad: fifteen menu designs</h1>
<p>Buff Squad is a rave brawler for one to four players that runs in the browser. These are fifteen candidate looks for its main menu and its genre select, where the players vote for the music they fight to. They are mockups, and none of them is in the game yet.</p>
<ul class="tiles">{tiles}</ul>
</header>
<div class="bar" role="group" aria-label="Which screen to show"><span>Show every design on</span>
<button type="button" data-size="tv" aria-pressed="true">a TV</button><button type="button" data-size="side" aria-pressed="false">a phone, sideways</button><button type="button" data-size="up" aria-pressed="false">a phone, upright</button>
<a class="go" href="try/#acid">Try them live</a></div>
<main>
{groups}<section class="group" id="layouts"><div class="words"><h2>{e(lay['title'])}</h2><p>{e(lay['text'])}</p></div><ul class="layouts">{layouts}</ul></section>
</main>
{FOOT.format(up='')}
<dialog id="view" aria-label="A design at full size"></dialog>
<script type="application/json" id="data">{json.dumps(viewer_data(), ensure_ascii=False).replace('</', '<' + chr(92) + '/')}</script>"""
    return page("Buff Squad: fifteen menu designs", "Fifteen candidate looks for a rave brawler's main menu and genre select, ten of them design systems built on rave looks from 1988 to 2008.", body, script="gallery.js", cls="gallery")


def viewer_data():
    """What the full-size viewer flips through: [id, number, name, {screen: {size: picture}}]."""
    out = []
    for i in ORDER:
        d, have = D[i], {}
        for s, first in (("menu", "night"), ("genre", "synthwave")):
            z = {k: f"{i}/{s}-{first if k == 'tv' else k}" for k in ("tv", "side", "up")}
            z = {k: v for k, v in z.items() if v in SIZES}
            if z and (s == "menu" or has_genre(d)):
                have[s] = z
        out.append([i, d["n"], d["name"], have, d["slug"]])
    for x in DATA["layouts"]["list"]:
        out.append([x["id"], "", "Layout: " + x["name"], {"genre": {k: f"{x['id']}/genre-{k}" for k in ("tv", "side", "up")}}, ""])
    return out


# ---- a design's own page
def chips(colours, wide=False):
    return "".join(f'<i style="background:{c}"{" class=wide" if wide else ""}></i>' for c in colours)


def picker(d, screen, up="../"):
    """One large picture and a button for every state of the screen."""
    i = d["id"]
    if screen == "menu":
        names = [(k, v, None) for k, v in ROWS.items()]
        first, what = "night", "lit"
    else:
        names = [(k, v[0], v[1]) for k, v in GENRES.items()]
        first, what = "synthwave", "open"
    names = [n for n in names if f"{i}/{screen}-{n[0]}" in SIZES]
    title = "Main menu" if screen == "menu" else "Genre select"
    if len(names) < 2:
        return f'<section class="wide"><h2>{title}</h2><a class="big" href="{up}img/{i}/{screen}-{first}.webp">{img(i, f"{screen}-{first}", alt(d, screen), up, "94vw", lazy=screen != "menu")}</a></section>'
    ink = d.get("genres", {}) if screen == "genre" else d.get("rows", {})
    b = "".join(f'<button type="button" data-src="{up}img/{i}/{screen}-{k}.webp" data-alt="{e(d["name"], quote=True)}: {e(v, quote=True)} {what}" aria-pressed="{"true" if k == first else "false"}">{"<span>" + chips(ink[k]) + "</span>" if k in ink else ""}{e(v)}{f" <small>{bpm}</small>" if bpm else ""}</button>' for k, v, bpm in names)
    return f"""<section class="wide picker"><h2>{title}</h2>
<a class="big" href="{up}img/{i}/{screen}-{first}.webp">{img(i, f"{screen}-{first}", f"{d['name']}: {ROWS[first] if screen == 'menu' else GENRES[first][0]} {what}", up, "(min-width: 1800px) 1720px, 94vw", lazy=screen != "menu")}</a>
<div class="states {screen}" role="group" aria-label="{'Which mode is lit' if screen == 'menu' else 'Which genre is open'}">{b}</div></section>"""


def others(d, up="../"):
    i, out = d["id"], ""
    for size, name, sizes in (("wide", "Ultrawide, 21:9", "(max-width: 760px) 94vw, 47vw"), ("side", "Phone, sideways", "(max-width: 760px) 94vw, 47vw"), ("43", "Square, 4:3", "(max-width: 760px) 94vw, 24vw"), ("up", "Phone, upright", "(max-width: 760px) 46vw, 300px")):
        pics = "".join(f'<a href="{up}img/{i}/{s}-{size}.webp">{img(i, f"{s}-{size}", d["name"] + ", " + ("main menu" if s == "menu" else "genre select") + ": " + name, up, sizes)}</a>' for s in ("menu", "genre") if f"{i}/{s}-{size}" in SIZES)
        if pics:
            out += f'<figure class="z{size}"><div>{pics}</div><figcaption>{name}</figcaption></figure>'
    return f'<section class="wide"><h2>Other screens</h2><div class="others">{out}</div></section>'


def part(d, name, text, label, up="../"):
    k = f"{d['id']}/part-{name}"
    if k not in SIZES:
        return ""
    w, h, _ = SIZES[k]
    return f'<figure><img src="{up}img/{k}.webp" width="{w}" height="{h}" alt="" loading="lazy" decoding="async"><figcaption><b>{label}</b> {e(text)}</figcaption></figure>'


def sheet(d, up="../"):
    i, s, m = d["id"], d["states"], d["motion"]
    swatches = "".join(f'<li style="background:{h};color:{ink_on(h)}"><b>{e(n)}</b><code>{h}</code><span>{e(t)}</span></li>' for n, h, t in d["colours"])
    pairs = "".join(f'<li><span class="sample" style="background:{b};color:{a}">Aa</span><b>{contrast(a, b):.1f}:1</b> {e(n)}</li>' for n, a, b in d["pairs"])
    note = f'<p>{e(d["pairsNote"])}</p>' if d.get("pairsNote") else ""
    rows = "".join(f'<li><span>{chips(c, True)}</span>{e(ROWS[k])}</li>' for k, c in d.get("rows", {}).items())
    genres = "".join(f'<li><span>{chips(c, True)}</span>{e(GENRES[k][0])} <small>{GENRES[k][1]}</small></li>' for k, c in d["genres"].items())
    hard = "".join(part(d, f"hard-{k}", f"{GENRES[g][1]} BPM", w, up) for k, (g, w) in enumerate(STEPS))
    faces = "".join(f"<tr><th>{e(a)}</th><td>{e(b)}</td><td>{e(c)}</td></tr>" for a, b, c in d["type"])
    li = lambda a: "".join(f"<li>{e(x)}</li>" for x in a)
    art = "".join(f'<img src="{up}img/{i}/part-art-{k}.webp" width="{SIZES[f"{i}/part-art-{k}"][0]}" height="{SIZES[f"{i}/part-art-{k}"][1]}" alt="" loading="lazy" decoding="async">' for k in range(5) if f"{i}/part-art-{k}" in SIZES)
    src = "".join(f'<li><a href="{x["url"]}">{e(x["name"])}</a>, {e(x["where"])}</li>' for x in d["from"])
    return f"""<section class="sheet"><h2>The system</h2>
<p class="rule"><b>The one rule</b> {e(d['rule'])}</p>
<div class="cards">
<div class="card full"><h3>States</h3><div class="parts">{part(d, 'lit', s['lit'], 'Lit.', up)}{part(d, 'rest', s['rest'], 'Not lit.', up)}{part(d, 'player', s['player'], 'A player is on it.', up)}{part(d, 'voted', s['voted'], 'Voted.', up)}</div></div>
<div class="card full"><h3>Colours</h3><ul class="swatches">{swatches}</ul></div>
<div class="card"><h3>Contrast</h3><ul class="pairs">{pairs}</ul>{note}</div>
<div class="card"><h3>The menu's colours</h3>{f'<ul class="inks">{rows}</ul>' if rows else ''}<p>{e(d['rowsHow'])}</p></div>
<div class="card full"><h3>The genres' colours</h3><ul class="inks many">{genres}</ul><p>{e(d['genresHow'])}</p></div>
<div class="card full"><h3>How fast and how hard</h3><div class="steps">{hard}</div><p>{e(d['hard'])} The steps are the game's own: {e(DATA['steps'])}.</p></div>
<div class="card full"><h3>Lettering</h3><div class="letters">{part(d, 'title', '', '', up)}{part(d, 'word', '', '', up)}{part(d, 'names', '', '', up)}</div><table><thead><tr><th>Face</th><th>Used for</th><th>Licence</th></tr></thead><tbody>{faces}</tbody></table></div>
<div class="card full"><h3>The fighters</h3><div class="art">{art}</div><p>{e(d['fighters'])}</p></div>
<div class="card"><h3>Surfaces</h3><p>{e(d['surfaces'])}</p></div>
<div class="card"><h3>What to avoid</h3><ul>{li(d['avoid'])}</ul></div>
<div class="card"><h3>How it would move</h3><p class="note">A plan only. Nothing on this site moves.</p><dl><dt>On the beat</dt><dd>{e(m['beat'])}</dd><dt>When the choice changes</dt><dd>{e(m['change'])}</dd><dt>When you pick it</dt><dd>{e(m['pick'])}</dd><dt>With flashing turned off</dt><dd>{e(m['still'])}</dd></dl></div>
<div class="card"><h3>What it costs</h3><p>{e(d['cost'])}</p><p>The art for both screens is {d['mb']:.1f} MB.</p></div>
<div class="card full"><h3>{'Where it comes from' if d['relation'] == 'from' else 'What it is closest to'}</h3><ul>{li(d['takes'])}</ul><ul class="sources">{src}</ul><p class="note">{'The libraries were used for ideas. None of their pictures are here.' if d['relation'] == 'from' else 'This one was drawn before the libraries were read, so these are its nearest entries, not its source.'}</p></div>
</div>
<p class="files">For whoever builds it: <a href="{up}tokens/{d['slug']}.json">the colours as design tokens</a>, <a href="{up}prompts/{d['slug']}.json">every picture's prompt</a> and <a href="{up}mock/{i}.js">the mockup's code</a>.</p>
</section>"""


def first_sheet(d, up="../"):
    extra = "".join(f'<figure class="zextra"><div><a href="{up}img/{d["id"]}/{k}.webp">{img(d["id"], k, d["name"] + ": " + t, up, "(max-width: 760px) 94vw, 47vw")}</a></div><figcaption>{t}</figcaption></figure>' for k, t in (("menu-saved", "With a saved night"), ("menu-options-open", "With the options open"), ("menu-states", "The other modes")) if f"{d['id']}/{k}" in SIZES)
    return f"""<section class="wide"><h2>Other states</h2><div class="others">{extra}</div></section>
<section class="sheet"><div class="cards"><div class="card"><h3>How it would move</h3><p class="note">A plan only. Nothing on this site moves.</p><p>{e(d['move'])}</p></div>
<div class="card"><h3>Not a rave design</h3><p>This is one of the first five, which were drawn before the brief was narrowed to a 1990s and 2000s rave look.</p></div></div>
<p class="files">For whoever builds it: <a href="{up}prompts/{d['slug']}.json">every picture's prompt</a>.</p></section>"""


def design(d):
    k, up = ORDER.index(d["id"]), "../"
    a, b = D[ORDER[k - 1]], D[ORDER[(k + 1) % len(ORDER)]]
    years = f' <span class="years">{e(d["years"])}</span>' if d.get("years") else ""
    parts = picker(d, "menu") + (picker(d, "genre") if has_genre(d) else "") + others(d) + (first_sheet(d) if d.get("short") else sheet(d))
    body = f"""<nav class="crumbs" aria-label="Designs"><a href="../#{d['slug']}">All fifteen designs</a><span><a href="../{a['slug']}/" rel="prev"><span aria-hidden="true">←</span> {a['n']} {e(a['name'])}</a><a href="../{b['slug']}/" rel="next">{b['n']} {e(b['name'])} <span aria-hidden="true">→</span></a></span></nav>
<main class="one-design">
<header class="intro"><h1><b>{d['n']}</b> {e(d['name'])}{years}</h1><p class="line">{e(d['line'])}</p><p>{e(d['idea'])}</p>
<div class="weigh"><p><b>Good</b> {e(d['good'])}</p><p><b>Catch</b> {e(d['catch'])}</p></div><p><a class="go" href="../try/#{d['id']}">Try it live</a></p></header>
{parts}
</main>
{FOOT.format(up=up)}"""
    return page(f"{d['name']}: a Buff Squad menu design", d["line"], body, up, "design.js", f"img/{d['id']}/menu-night.webp", d["slug"] + "/", "page")


def tokens(d):
    """The W3C design tokens format: every colour with what it is for."""
    def colour(h, text=None):
        out = {"$type": "color", "$value": {"colorSpace": "srgb", "components": [round(int(h[i:i + 2], 16) / 255, 4) for i in (1, 3, 5)], "hex": h}}
        return {**out, "$description": text} if text else out
    slug = lambda t: t.lower().replace(" ", "-")
    out = {"$description": f"{d['name']}: {d['line']}", "colour": {slug(n): colour(h, t) for n, h, t in d["colours"]}}
    if d.get("rows"):
        out["menu"] = {"$description": d["rowsHow"], **{k: {str(n + 1): colour(c) for n, c in enumerate(v)} for k, v in d["rows"].items()}}
    out["genre"] = {"$description": d["genresHow"], **{k: {str(n + 1): colour(c) for n, c in enumerate(v)} for k, v in d["genres"].items()}}
    out["player"] = {"$description": "The game's own colours for its four players.", **{f"p{n + 1}": colour(c) for n, c in enumerate(DATA["players"])}}
    return json.dumps(out, indent=1, ensure_ascii=False) + "\n"


def write(path, text):
    path = ROOT / path
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8", newline="\n")


if __name__ == "__main__":
    write("index.html", gallery())
    for d in DATA["designs"]:
        write(f"{d['slug']}/index.html", design(d))
        if not d.get("short"):
            write(f"tokens/{d['slug']}.json", tokens(d))
    options = "".join(f'<optgroup label="{e(g["title"], quote=True)}">' + "".join(f'<option value="{i}">{D[i]["n"]} {e(D[i]["name"])}</option>' for i in g["designs"]) + "</optgroup>" for g in DATA["groups"])
    live = {i: {k: v for k, v in (("o", D[i].get("o")), ("genre", has_genre(D[i])), ("slug", D[i]["slug"]), ("name", D[i]["name"])) if v is not None} for i in ORDER}
    write("try/index.html", page("Try the Buff Squad menu designs", "The fifteen candidate designs, live in your own window.", f"""<div id="room" aria-live="off"></div>
<div id="tools"><a class="home" href="../" title="All fifteen designs"><span aria-hidden="true">←</span><span class="long"> All designs</span></a>
<span class="which"><button type="button" id="back" aria-label="The design before">◀</button><label><span class="hide">Design</span><select id="which">{options}</select></label><button type="button" id="on" aria-label="The next design">▶</button></span>
<span class="screens" role="group" aria-label="Which screen"><button type="button" data-s="menu">Main menu</button><button type="button" data-s="genre">Genre select</button></span>
<span id="say" role="status"></span><a id="more" class="long" href="../">About it</a><button type="button" id="full">Full screen</button></div>
<script type="application/json" id="data">{json.dumps({"designs": live, "order": ORDER, "rows": list(ROWS), "genres": list(GENRES)}, ensure_ascii=False)}</script>""", "../", "try/try.js", "img/acid/menu-night.webp", "try/", "live"))
    print(f"{len(DATA['designs'])} designs, {len(SIZES)} pictures")
