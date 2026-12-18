"""
Ajoute les traductions des nouveaux défis (nouveaux_defis_trad_xx.py) dans i18n/cours/xx/mN.txt.
Le numéro de chaque défi est calculé d'après sa place dans le module. On peut le relancer : un défi déjà traduit est ignoré.
Usage : python3 i18n/ajouter_trad_defis.py   puis   node i18n/cours.js construire
"""
import os, re, importlib, sys
ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ICI)
from nouveaux_defis import DEFIS, WWW

ORDRE = ["consigne", "question", "depart", "code", "attendu", "choix", "indices", "explication", "solution"]

for lang in ["en", "de", "es"]:
    T = importlib.import_module(f"nouveaux_defis_trad_{lang}").T
    for fichier in DEFIS:
        num = fichier.split("-")[0]  # m1, m2…
        src = open(os.path.join(WWW, fichier + ".js"), encoding="utf-8").read()
        ids = re.findall(r'^\s+id: "?(d-[a-z0-9-]+)"?', src[src.index("  defis: ["):], re.M)
        p = os.path.join(ICI, "cours", lang, num + ".txt")
        txt = open(p, encoding="utf-8").read()
        ajout = []
        for d in DEFIS[fichier]:
            n = ids.index(d["id"])
            if f"@ defis.{n}." in txt:
                continue
            t = T[d["id"]]
            for k in ORDRE:
                if k not in t:
                    continue
                v = t[k]
                if isinstance(v, list):
                    for i, x in enumerate(v):
                        ajout.append(f"@ defis.{n}.{k}.{i}\n{x}")
                else:
                    ajout.append(f"@ defis.{n}.{k}\n{v}")
        if ajout:
            open(p, "w", encoding="utf-8").write(txt.rstrip("\n") + "\n" + "\n".join(ajout) + "\n")
            print(lang, num, len(ajout), "lignes")
