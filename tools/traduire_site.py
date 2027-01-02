#!/usr/bin/env python3
"""
Traduction du site (site/) en anglais, allemand et espagnol.

Les pages françaises de site/ sont la source. Les traductions sont rangées
dans site/i18n/<langue>.json : chaque texte français y est associé à sa traduction.

  python3 tools/traduire_site.py --extraire   liste les textes français sans traduction
  python3 tools/traduire_site.py              génère site/en/, site/de/, site/es/ et sitemap.xml

Après une modification d'une page française : lancer --extraire, ajouter les
traductions manquantes dans les fichiers JSON, puis relancer la génération.
"""
import json, re, sys
from pathlib import Path
from urllib.parse import quote, unquote
from bs4 import BeautifulSoup, NavigableString, Tag

RACINE = Path(__file__).resolve().parent.parent / "site"
URL = "https://tuply.svgstudios.app/"
# Adresses publiques sans « .html » : Cloudflare redirige vers cette forme, GitHub Pages l'accepte aussi
def public(page):
    return "" if page == "index.html" else page.removesuffix(".html")
LANGUES = ["en", "de", "es"]
NOMS = {"fr": "Français", "en": "English", "de": "Deutsch", "es": "Español"}
PAGES = ["index.html", "devlog.html", "confidentialite.html", "cookies.html", "conditions.html", "mentions-legales.html", "suppression-compte.html", "ateliers.html", "telecharger.html"]
INLINE = {"b", "strong", "i", "em", "code", "a", "span", "small", "time", "br", "sup"}
ATTRS = ["alt", "aria-label", "title"]
CONTENEURS = {"div", "nav", "section", "header", "footer", "main", "article", "ul", "ol", "figure", "form", "body"}

def lettres(t):
    return re.search(r"[A-Za-zÀ-ÿ]", t or "") is not None

def interne(el):
    return el.decode_contents().strip()

def inline_seulement(el):
    for c in el.descendants:
        if isinstance(c, Tag) and c.name not in INLINE:
            return False
    return True

def unites(el, out):
    """Les blocs de texte à traduire : les éléments les plus hauts qui ne contiennent que du texte et des balises en ligne."""
    for c in el.children:
        if not isinstance(c, Tag) or c.name in ("script", "style"):
            continue
        if c.get("data-nom") is not None and c.name == "span":
            continue
        if c.name not in CONTENEURS and inline_seulement(c) and lettres(c.get_text()):
            out.append(c)
        else:
            unites(c, out)

def mailtos(soup):
    for a in soup.find_all("a", href=True):
        if a["href"].startswith("mailto:") and "?" in a["href"]:
            yield a

def textes(soup):
    """Tous les textes français d'une page, dans l'ordre."""
    t = []
    if soup.title: t.append(soup.title.string)
    for m in soup.find_all("meta"):
        if m.get("name") == "description" or m.get("property") in ("og:title", "og:description"):
            t.append(m["content"])
    for el in soup.find_all(True):
        for a in ATTRS:
            if lettres(el.get(a)): t.append(el[a])
    for a in mailtos(soup):
        q = a["href"].split("?", 1)[1]
        for part in q.split("&"):
            k, v = part.split("=", 1)
            t.append(unquote(v))
    body = []
    unites(soup.body, body)
    t += [interne(u) for u in body]
    return t, body

def source(page):
    """La page française, sans le sélecteur de langue ni les liens hreflang (ajoutés à la génération)."""
    soup = BeautifulSoup((RACINE / page).read_text(encoding="utf-8"), "html.parser")
    for x in soup.select(".lang-switch"): x.decompose()
    for x in soup.find_all("link", rel="alternate"): x.decompose()
    return str(soup)

def charger(l):
    p = RACINE / "i18n" / f"{l}.json"
    return json.loads(p.read_text(encoding="utf-8")) if p.exists() else {}

def chemins(soup, l):
    """Les liens vers les fichiers communs remontent d'un dossier."""
    for el in soup.find_all(True):
        for a in ("href", "src", "poster"):
            v = el.get(a)
            if not v or v.startswith(("http", "mailto:", "#", "data:")):
                continue
            if v.split("#")[0] in PAGES or v.split("#")[0] == "":
                continue
            if v.startswith("assets/img/ecran-"):  # captures de l'appli dans la langue de la page
                v = v.replace("assets/img/", f"assets/img/{l}/", 1)
            el[a] = "../" + v

def alternates(soup, page, l):
    head = soup.head
    for x in head.find_all("link", rel=["alternate", "canonical"]):
        x.decompose()
    fin = public(page)
    head.append(soup.new_tag("link", rel="canonical", href=URL + l + "/" + fin)); head.append("\n")
    for lg in ["fr"] + LANGUES + ["x-default"]:
        href = URL + ("" if lg in ("fr", "x-default") else lg + "/") + fin
        tag = soup.new_tag("link", rel="alternate", hreflang=lg, href=href)
        head.append(tag); head.append("\n")

def selecteur(soup, page, l):
    for x in soup.select(".lang-switch"):
        x.decompose()
    nav = soup.select_one("header .top-in")
    d = soup.new_tag("details", attrs={"class": "lang-switch"})
    s = soup.new_tag("summary", attrs={"aria-label": f"Langue · Language : {NOMS[l]}"}); s.string = l.upper()
    liste = soup.new_tag("div", attrs={"class": "lang-list"})
    d.append(s); d.append(liste)
    for lg in ["fr"] + LANGUES:
        if l == "fr":
            href = page if lg == "fr" else f"{lg}/{page}"
        else:
            href = f"../{page}" if lg == "fr" else (page if lg == l else f"../{lg}/{page}")
        a = soup.new_tag("a", href=href, hreflang=lg, lang=lg)
        a.string = NOMS[lg]
        if lg == l: a["aria-current"] = "true"
        liste.append(a)
    nav.append(d)

def francais(page):
    """Ajoute le sélecteur et les liens hreflang à la page française, sans toucher au reste du fichier."""
    f = RACINE / page
    t = f.read_text(encoding="utf-8")
    t = re.sub(r'\n *<(nav|details) class="lang-switch".*?</\1>', "", t, flags=re.S)
    t = re.sub(r'<link rel="alternate" hreflang="[^"]+" href="[^"]+">\n', "", t)
    fin = public(page)
    t = re.sub(r'<link rel="canonical" href="[^"]+">\n', "", t)
    liens = f'<link rel="canonical" href="{URL}{fin}">\n' + "".join(f'<link rel="alternate" hreflang="{lg}" href="{URL}{"" if lg in ("fr", "x-default") else lg + "/"}{fin}">\n'
                    for lg in ["fr"] + LANGUES + ["x-default"])
    t = t.replace("</head>", liens + "</head>", 1)
    sel = '<details class="lang-switch"><summary aria-label="Langue · Language : Français">FR</summary><div class="lang-list">' + "".join(
        f'<a href="{page if lg == "fr" else lg + "/" + page}" hreflang="{lg}" lang="{lg}"'
        + (' aria-current="true"' if lg == "fr" else "") + f'>{NOMS[lg]}</a>' for lg in ["fr"] + LANGUES) + "</div></details>"
    i = t.index("</header>")
    j = t.rindex("</div>", 0, i)
    t = t[:j] + "  " + sel + "\n  " + t[j:]
    f.write_text(t, encoding="utf-8")

def generer():
    manquants = {l: [] for l in LANGUES}
    dicos = {l: charger(l) for l in LANGUES}
    for page in PAGES:
        src = source(page)
        francais(page)
        for l in LANGUES:
            D = dicos[l]
            tr = lambda s: D.get(s) if D.get(s) is not None else (manquants[l].append(s) or s)
            soup = BeautifulSoup(src, "html.parser")
            soup.html["lang"] = l
            if soup.title: soup.title.string = tr(soup.title.string)
            for m in soup.find_all("meta"):
                if m.get("name") == "description" or m.get("property") in ("og:title", "og:description"):
                    m["content"] = tr(m["content"])
            for el in soup.find_all(True):
                for a in ATTRS:
                    if lettres(el.get(a)): el[a] = tr(el[a])
            for a in mailtos(soup):
                base, q = a["href"].split("?", 1)
                parts = []
                for part in q.split("&"):
                    k, v = part.split("=", 1)
                    parts.append(k + "=" + quote(tr(unquote(v)), safe=""))
                a["href"] = base + "?" + "&".join(parts)
            body = []
            unites(soup.body, body)
            for u in body:
                t = tr(interne(u))
                u.clear()
                for n in list(BeautifulSoup(t, "html.parser").contents):
                    u.append(n)
            chemins(soup, l)
            selecteur(soup, page, l)
            alternates(soup, page, l)
            (RACINE / l).mkdir(exist_ok=True)
            (RACINE / l / page).write_text(str(soup), encoding="utf-8")
    sitemap()
    for l, m in manquants.items():
        if m: print(f"{l} : {len(set(m))} texte(s) sans traduction (laissés en français)")

def sitemap():
    x = ['<?xml version="1.0" encoding="UTF-8"?>',
         '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">']
    for page in PAGES:
        fin = public(page)
        alts = "".join(f'<xhtml:link rel="alternate" hreflang="{lg}" href="{URL}{"" if lg in ("fr", "x-default") else lg + "/"}{fin}"/>'
                       for lg in ["fr"] + LANGUES + ["x-default"])
        for lg in ["fr"] + LANGUES:
            x.append(f'  <url><loc>{URL}{"" if lg == "fr" else lg + "/"}{fin}</loc><lastmod>{__import__("datetime").date.today()}</lastmod>{alts}</url>')
    x.append(f'  <url><loc>{URL}app/</loc><lastmod>{__import__("datetime").date.today()}</lastmod></url>')
    x.append("</urlset>")
    (RACINE / "sitemap.xml").write_text("\n".join(x) + "\n", encoding="utf-8")

def extraire():
    vus, tous = set(), []
    for page in PAGES:
        t, _ = textes(BeautifulSoup(source(page), "html.parser"))
        for s in t:
            if s not in vus: vus.add(s); tous.append(s)
    for l in LANGUES:
        D = charger(l)
        m = [s for s in tous if s not in D]
        print(f"{l} : {len(m)} manquant(s)")
    json.dump([s for s in tous if s not in charger("en")], open("/tmp/i18n-a-traduire.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("Liste : /tmp/i18n-a-traduire.json")

if __name__ == "__main__":
    extraire() if "--extraire" in sys.argv else generer()
