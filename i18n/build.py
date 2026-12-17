# Génère www/i18n/ui-en.js, ui-de.js, ui-es.js à partir de i18n/ui.py
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from ui import UI
racine = os.path.join(os.path.dirname(__file__), "..", "www", "i18n")
os.makedirs(racine, exist_ok=True)
vus = {}
for i, ligne in enumerate(UI):
    assert len(ligne) == 4, ligne
    fr = ligne[0]
    for j, t in enumerate(ligne[1:]):
        assert fr.count("{}") == t.count("{}") and fr.count("#") == t.count("#"), (fr, t)
    if fr in vus and vus[fr] != ligne: print("doublon différent :", fr)
    vus[fr] = ligne
for j, code in enumerate(["en", "de", "es"]):
    d = {fr: l[j + 1] for fr, l in vus.items()}
    with open(os.path.join(racine, f"ui-{code}.js"), "w", encoding="utf-8") as f:
        f.write("/* Généré par i18n/build.py à partir de i18n/ui.py : ne pas modifier à la main. */\n")
        f.write(f"window.TUPLY_I18N.ui = {json.dumps(d, ensure_ascii=False, indent=0)};\n")
print(len(vus), "entrées")
