/*
  Tuply : traduction des cours.
    node i18n/cours.js extraire m1        écrit i18n/cours/fr/m1.txt (les textes français à traduire)
    node i18n/cours.js construire         génère www/i18n/cours-en.js, cours-de.js, cours-es.js
  Format d'un fichier de traduction (i18n/cours/<langue>/<module>.txt) :
    @ lecons.0.titre
    Say hello
    @ lecons.0.etapes.0.texte
    ...
  Chaque entrée commence par « @ chemin » et va jusqu'à la suivante. Une entrée absente garde le français.
  Modules : m1 à m9 (Bases de Python), a1 et a2 (modules avancés).
*/
const fs = require("fs"), vm = require("vm"), path = require("path");
const WWW = path.join(__dirname, "..", "www"), DIR = path.join(__dirname, "cours");
const FICHIERS = ["m1-premiers-pas", "m2-textes", "m3-decisions", "m4-boucles", "m5-listes", "m6-dictionnaires", "m7-fonctions", "m8-erreurs-fichiers", "m9-projet"];
const CHAMPS = new Set(["titre", "sujet", "texte", "code", "astuce", "question", "choix", "explication", "aide", "retenir", "consigne", "depart", "attendu", "tests", "indices", "solution", "lignes", "reponses", "exige", "interdit", "quiz", "etapes", "lecons", "exercices", "defis"]);

function charger() {
  const c = {}; c.window = c; vm.createContext(c);
  for (const f of ["bases-python", ...FICHIERS, "avances"]) vm.runInContext(fs.readFileSync(path.join(WWW, "content", f + ".js"), "utf8"), c);
  const mods = {};
  c.TUPLY_MODULES.forEach((m, i) => (mods["m" + (i + 1)] = m));
  c.TUPLY_AVANCES.modules.forEach((m, i) => (mods["a" + (i + 1)] = m));
  return mods;
}
function aplatir(o, pre, out) {
  if (typeof o === "string") { out.push([pre, o]); return out; }
  if (Array.isArray(o)) { o.forEach((x, i) => aplatir(x, pre + "." + i, out)); return out; }
  if (o && typeof o === "object") for (const [k, v] of Object.entries(o)) if (CHAMPS.has(k)) aplatir(v, pre ? pre + "." + k : k, out);
  return out;
}
function lire(f) {
  const t = fs.readFileSync(f, "utf8").replace(/\r/g, ""), res = [];
  for (const bloc of t.split(/^@ /m).slice(1)) {
    const i = bloc.indexOf("\n");
    res.push([bloc.slice(0, i).trim(), bloc.slice(i + 1).replace(/\n+$/, "")]);
  }
  return res;
}
function poser(obj, chemin, val) {
  const p = chemin.split(".");
  let o = obj;
  p.forEach((k, i) => {
    const dernier = i === p.length - 1, suivantNum = !dernier && /^\d+$/.test(p[i + 1]);
    if (dernier) o[k] = val;
    else { if (o[k] == null) o[k] = suivantNum ? [] : {}; o = o[k]; }
  });
}
const [cmd, arg] = process.argv.slice(2);
if (cmd === "extraire") {
  const mods = charger(), m = mods[arg];
  fs.mkdirSync(path.join(DIR, "fr"), { recursive: true });
  const out = aplatir(m, "", []).map(([k, v]) => `@ ${k}\n${v}\n`).join("");
  fs.writeFileSync(path.join(DIR, "fr", arg + ".txt"), out);
  console.log(arg, out.length, "caractères");
} else if (cmd === "construire") {
  const mods = charger();
  for (const L of ["en", "de", "es"]) {
    const res = { modules: [], avances: [] };
    let n = 0, inconnus = 0;
    for (const cle of Object.keys(mods)) {
      const f = path.join(DIR, L, cle + ".txt");
      if (!fs.existsSync(f)) continue;
      const fr = new Map(aplatir(mods[cle], "", []));
      const o = {};
      for (const [k, v] of lire(f)) {
        if (!fr.has(k)) { console.log(`${L}/${cle} : chemin inconnu ${k}`); inconnus++; continue; }
        poser(o, k, v); n++;
      }
      const num = +cle.slice(1) - 1;
      (cle[0] === "m" ? res.modules : res.avances)[num] = o;
    }
    fs.writeFileSync(path.join(WWW, "i18n", `cours-${L}.js`),
      `/* Généré par i18n/cours.js à partir de i18n/cours/${L}/ : ne pas modifier à la main. */\nwindow.TUPLY_I18N.cours = ${JSON.stringify(res)};\n`);
    console.log(L, n, "textes traduits", inconnus ? `(${inconnus} chemins inconnus)` : "");
  }
}
