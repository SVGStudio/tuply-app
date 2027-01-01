/* Tuply : logique de l'application */
"use strict";

const P = window.TUPLY_PARCOURS;
/* Modules avancés (Tuply Plus) : ajoutés à la suite, marqués plus: true. Les badges et le diplôme ne comptent que les bases. */
const NB_BASES = P.modules.length;
(window.TUPLY_AVANCES ? window.TUPLY_AVANCES.modules : []).forEach((m) => P.modules.push({ ...m, plus: true }));
const BASES = P.modules.slice(0, NB_BASES);
const nomModule = (i) => (P.modules[i].plus ? `Module avancé ${i - NB_BASES + 1}` : `Module ${i + 1}`);
const DEFIS = window.TUPLY_DEFIS || [];
// Barème d'XP
const XP = { exercice: 5, exerciceAide: 2, lecon: 10, module: 30, defi: 5, revision: 3, boss: 30 };
// Révision espacée : nombre de jours avant la révision suivante, après 1, 2 puis 3 réussites
const ECARTS_REVISION = [1, 3, 7];
const DELAI_MAX_MS = 5000; // au-delà, on arrête le programme (boucle infinie probable)

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const NB = " ";

/* ---------- Icônes ---------- */
const ICON_CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const ICON_FLAMME = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2c.8 3.6 5.5 6 5.5 11.5a5.5 5.5 0 01-11 0c0-2.8 1.4-4.6 2.9-6.2.2 2 1.2 3.3 2.6 3.9-.9-3.3-.6-6.3 0-9.2z"/></svg>';
const ICON_GEL = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9 4l3 3 3-3M9 20l3-3 3 3"/></svg>';
const ICON_TROPHEE = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M7 4h10v5a5 5 0 01-10 0V4zM7 6H4v2a3 3 0 003 3M17 6h3v2a3 3 0 01-3 3M12 14v4M8 21h8"/></svg>';
const ICON_CIBLE = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/></svg>';
const ICON_PLUS = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>';
const ICON_LOCK = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 10V8a5 5 0 0110 0v2h1a1 1 0 011 1v9a1 1 0 01-1 1H6a1 1 0 01-1-1v-9a1 1 0 011-1h1zm2 0h6V8a3 3 0 00-6 0v2z"/></svg>';

/* ---------- Sauvegarde sur l'appareil ---------- */
const CLE = "tuply.v1";
const ETAT_VIDE = () => ({
  niveau: null, faites: [], sautes: [], xp: 0, jours: [],
  exos: {},      // "idLeçon#n" → "p" (réussi sans aide) ou "a" (avec aide)
  revis: {},     // "idLeçon#n" → { due: "AAAA-MM-JJ", n: réussites }
  revisOk: 0,    // révisions réussies
  defisOk: {},   // id du défi → 1
  boss: {},      // index du module → 1 quand son boss est vaincu (carte d'aventure)
  session: null, // défis du jour
  badges: [],
  rappel: { actif: false, heure: "18:00" },
  sons: true,        // effets sonores
  objectif: 20,      // XP visés chaque jour
  xpJours: {},       // "AAAA-MM-JJ" → XP gagnés ce jour-là
  gels: 0,           // gels de série en réserve
  geles: [],         // jours sauvés par un gel
  gelsAttente: { plus: 0, jours: [] }, // gels gagnés et jours gelés pas encore enregistrés en ligne (compte.js)
  paliers: [],       // paliers de série déjà récompensés (en jours)
  bac: null,         // code du terrain de jeu
  plusDemo: false,   // Tuply Plus actif (pour l'instant : accès test par code, vérifié par Supabase)
  plusCode: false,   // vrai seulement si le code a été validé par le serveur
  animations: true,  // transitions et petits mouvements
});
let st = ETAT_VIDE();
window.etatVide = ETAT_VIDE;
try { st = Object.assign(st, JSON.parse(localStorage.getItem(CLE) || "{}")); } catch (e) {}
window.sonsActifs = () => st.sons !== false;
// Animations : coupées si la personne l'a choisi, ou si son appareil demande moins de mouvement
const animsOff = () => st.animations === false || matchMedia("(prefers-reduced-motion: reduce)").matches;
const majAnims = () => document.documentElement.classList.toggle("sans-anim", animsOff());
function anime(el, c) {
  if (!el || animsOff()) return;
  el.classList.remove(c);
  void el.offsetWidth; // relance l'animation si elle vient de jouer
  el.classList.add(c);
  el.addEventListener("animationend", () => el.classList.remove(c), { once: true });
}
// Fait défiler un nombre jusqu'à sa valeur (écran de fin)
function compter(el, fin, prefixe = "") {
  if (animsOff() || !(fin > 0)) return (el.textContent = prefixe + fin);
  const t0 = performance.now(), d = 700;
  const pas = (t) => { const k = Math.min(1, (t - t0) / d); el.textContent = prefixe + Math.round(fin * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(pas); };
  requestAnimationFrame(pas);
}
const son = (nom) => window.Sons && Sons.jouer(nom);
const save = () => {
  try { localStorage.setItem(CLE, JSON.stringify(st)); } catch (e) {}
  if (window.apresSauvegarde) window.apresSauvegarde(); // sauvegarde en ligne (compte.js)
  clearTimeout(save.widget);
  save.widget = setTimeout(majWidget, 1000);
};

const jour = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
/* ---------- Tupi, la mascotte (dessin dans mascotte.js) ---------- */
const PHRASES_TUPI = [
  "Une leçon par jour, et Python n'aura plus de secrets pour toi.",
  "Les erreurs, c'est normal : même moi je m'emmêle parfois.",
  "Prêt à boucler la boucle ? Moi, je suis déjà enroulé !",
  "Petit rappel : en Python, l'indentation compte. Comme mes anneaux.",
  "Cinq minutes suffisent pour avancer. On y va ?",
  "Tu progresses vite. Je suis fier de toi !",
  "Un défi t'attend dans l'onglet Défis.",
];

/* ---------- Série, gels et paliers ---------- */
const GELS_MAX = () => (st.plusDemo ? 5 : 2);
const PALIERS = [{ n: 3, xp: 10 }, { n: 7, xp: 25 }, { n: 14, xp: 50 }, { n: 30, xp: 100 }, { n: 50, xp: 150 }, { n: 100, xp: 300 }, { n: 200, xp: 500 }, { n: 365, xp: 1000 }];
const joursSerie = () => new Set([...st.jours, ...st.geles]); // jours qui tiennent la série (un jour gelé la garde, sans l'allonger)
let annonce = null;   // ce qui s'est passé aujourd'hui, montré sur l'écran de fin : { serie, palier, gel, objectif }
let gelUtilise = 0;   // jours tout juste sauvés par un gel : joue le son une fois sur l'accueil
const annoncer = (k, v) => { annonce = annonce || {}; annonce[k] = v; };
function gagnerGel() {
  if (st.gels >= GELS_MAX()) return false;
  st.gels++;
  st.gelsAttente = { ...st.gelsAttente, plus: st.gelsAttente.plus + 1 };
  return true;
}
function marquerJour() {
  const j = jour();
  if (st.jours.includes(j)) return false;
  st.jours.push(j);
  st.jours = st.jours.slice(-400);
  const s = serie();
  annoncer("serie", s);
  if (s % 7 === 0 && gagnerGel()) annoncer("gel", true);
  for (const p of PALIERS) if (s >= p.n && !st.paliers.includes(p.n)) { st.paliers.push(p.n); gagner(p.xp); annoncer("palier", p); }
  save();
  return true;
}
// À l'ouverture : si des jours ont été manqués et qu'il reste assez de gels, ils sauvent la série
function appliquerGels() {
  const tous = [...joursSerie()].sort();
  if (!tous.length || !st.gels) return;
  const hier = plusJours(-1), d = new Date(tous[tous.length - 1] + "T12:00:00"), manques = [];
  for (;;) { d.setDate(d.getDate() + 1); const j = jour(d); if (j > hier) break; manques.push(j); }
  if (!manques.length || manques.length > st.gels) return; // trop de jours manqués : la série est perdue
  st.gels -= manques.length;
  st.geles = [...st.geles, ...manques].slice(-100);
  st.gelsAttente = { ...st.gelsAttente, jours: [...st.gelsAttente.jours, ...manques] };
  gelUtilise = manques.length;
  save();
}
// Nombre de jours pratiqués dans la série en cours. Les jours gelés font le pont mais ne comptent pas.
function serie() {
  const s = joursSerie(), faits = new Set(st.jours), d = new Date();
  if (!s.has(jour(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (s.has(jour(d))) { if (faits.has(jour(d))) n++; d.setDate(d.getDate() - 1); }
  return n;
}
const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? "s" : ""}`;
function plusJours(n) { const d = new Date(); d.setDate(d.getDate() + n); return jour(d); }
// Jours gelés juste avant aujourd'hui (série sauvée, en attente d'une activité)
function gelesRecents() {
  let n = 0;
  while (st.geles.includes(plusJours(-1 - n))) n++;
  return n;
}
function record() {
  const jours = [...joursSerie()].sort(), faits = new Set(st.jours);
  let best = 0, cur = 0, prev = null;
  for (const j of jours) {
    const d = new Date(j + "T12:00:00");
    cur = (prev && Math.round((d - prev) / 864e5) === 1 ? cur : 0) + (faits.has(j) ? 1 : 0);
    best = Math.max(best, cur);
    prev = d;
  }
  return best;
}
const nbPropres = () => Object.values(st.exos).filter((v) => v === "p").length;
const xpDuJour = () => st.xpJours[jour()] || 0;
function gagner(xp) {
  const j = jour(), avant = st.xpJours[j] || 0;
  st.xp += xp;
  st.xpJours[j] = avant + xp;
  if (!gainMission) compter_("xp", xp);
  if (window.ligueGain) window.ligueGain(xp);
  if (avant < st.objectif && avant + xp >= st.objectif) annoncer("objectif", true);
  const cles = Object.keys(st.xpJours).sort();
  if (cles.length > 60) cles.slice(0, cles.length - 60).forEach((k) => delete st.xpJours[k]);
  return xp;
}

/* ---------- Parcours : état des modules et des leçons ---------- */
const fait = (l) => st.faites.includes(l.id);
const modFini = (m) => m.lecons.length > 0 && m.lecons.every(fait);
const BOSS = () => (window.TUPLY_BOSS && (window.TUPLY_BOSS[window.TUPLY_I18N.LANG] || window.TUPLY_BOSS.fr)) || [];
const aBoss = (i) => i < NB_BASES && !!BOSS()[i];
// Boss vaincu, ou module entièrement passé au choix du niveau : l'île suivante s'ouvre
const bossVaincu = (i) => !aBoss(i) || !!(st.boss || {})[i] || P.modules[i].lecons.every((l) => st.sautes.includes(l.id));
const modOuvert = (i) => P.modules[i].lecons.length > 0 && (P.modules[i].plus ? !!st.plusDemo : i === 0 || (modFini(P.modules[i - 1]) && bossVaincu(i - 1)) || P.modules[i].lecons.some(fait));
const modGagne = (m) => modFini(m) && !m.lecons.some((l) => st.sautes.includes(l.id));
const modProgres = (m) => (m.lecons.length ? m.lecons.filter(fait).length / m.lecons.length : 0);
function prochaine() {
  for (let mi = 0; mi < P.modules.length; mi++) {
    if (!modOuvert(mi)) continue;
    const li = P.modules[mi].lecons.findIndex((l) => !fait(l));
    if (li >= 0) return { m: mi, l: li };
  }
  return null;
}
function exoParCle(cle) {
  const [id, n] = cle.split("#");
  for (let mi = 0; mi < P.modules.length; mi++) {
    const li = P.modules[mi].lecons.findIndex((l) => l.id === id);
    if (li >= 0) { const l = P.modules[mi].lecons[li], ex = l.exercices[+n]; return ex ? { m: mi, li, l, ex } : null; }
  }
  return null;
}
function suivante(mi, li) {
  const m = P.modules[mi];
  if (li + 1 < m.lecons.length) return { m: mi, l: li + 1 };
  for (let j = mi + 1; j < P.modules.length; j++) if (P.modules[j].lecons.length && modOuvert(j)) return { m: j, l: 0 };
  return null;
}

/* ---------- Python (dans un worker, avec délai maximal) ---------- */
const Python = {
  worker: null, ready: null, pending: null, n: 0, chain: Promise.resolve(),
  start() {
    this.worker = new Worker("python-worker.js", { type: "module" });
    $("#py-status").hidden = false;
    this.ready = new Promise((ok) => {
      this.worker.onmessage = ({ data }) => {
        if (data.type === "ready") { $("#py-status").hidden = true; ok(); }
        else if (data.type === "result" && this.pending && this.pending.id === data.id) { const p = this.pending; this.pending = null; p.done(data); }
      };
    });
    this.worker.onerror = (e) => { $("#py-status").textContent = "Python n'a pas pu démarrer : " + (e.message || "erreur inconnue"); $("#py-status").hidden = false; };
  },
  run(code, tests) {
    const job = this.chain.then(() => this._run(code, tests));
    this.chain = job.catch(() => {});
    return job;
  },
  async _run(code, tests) {
    await this.ready;
    const id = ++this.n;
    return new Promise((done) => {
      const timer = setTimeout(() => {
        this.pending = null;
        this.worker.terminate();
        this.start();
        done({ out: "", err: null, timeout: true });
      }, DELAI_MAX_MS);
      this.pending = { id, done: (r) => { clearTimeout(timer); done(r); } };
      this.worker.postMessage({ id, code, tests });
    });
  },
};

/* ---------- Coloration syntaxique ---------- */
const KW = new Set("False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield".split(" "));
const TOK = /(#[^\n]*)|("""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_À-ſ][\wÀ-ſ]*)/g;
function colorer(src) {
  let html = "", last = 0, prev = "", m;
  TOK.lastIndex = 0;
  while ((m = TOK.exec(src))) {
    html += esc(src.slice(last, m.index));
    const t = esc(m[0]);
    if (m[1]) html += `<span class="tk-com">${t}</span>`;
    else if (m[2]) html += `<span class="tk-str">${t}</span>`;
    else if (m[3]) html += `<span class="tk-num">${t}</span>`;
    else if (KW.has(m[4])) html += `<span class="tk-kw">${t}</span>`;
    else if (prev === "def" || prev === "class") html += `<span class="tk-def">${t}</span>`;
    else html += t;
    if (m[4]) prev = m[4];
    last = TOK.lastIndex;
    if (m[0] === "") TOK.lastIndex++;
  }
  return html + esc(src.slice(last));
}

/* ---------- Erreurs Python expliquées en français ---------- */
function expliquer(err) {
  const t = err.type || "", m = err.msg || "";
  let x;
  if (t === "IndentationError") {
    if (/expected an indented block/.test(m)) x = "après une ligne qui finit par deux-points, il faut décaler la ligne suivante de 4 espaces (touche Tab).";
    else if (/unexpected indent/.test(m)) x = "cette ligne est décalée alors qu'elle ne devrait pas l'être.";
    else if (/unindent does not match/.test(m)) x = "le décalage de cette ligne ne correspond à aucune ligne au-dessus. Utilise toujours 4 espaces.";
    else x = "le décalage des lignes (les espaces au début) n'est pas correct.";
  } else if (t === "TabError") x = "tu mélanges tabulations et espaces au début des lignes. Utilise seulement des espaces.";
  else if (t === "SyntaxError") {
    if (/expected ':'/.test(m)) x = "il manque les deux-points « : » à la fin de la ligne.";
    else if (/unterminated (triple-quoted )?string|EOL while/.test(m)) x = "un texte n'est pas refermé : il manque un guillemet.";
    else if (/was never closed/.test(m)) x = "une parenthèse ou un crochet n'est pas refermé.";
    else if (/unmatched|does not match opening/.test(m)) x = "une parenthèse ou un crochet fermant est en trop, ou ne correspond pas.";
    else if (/Maybe you meant '=='/.test(m)) x = "pour comparer deux valeurs, utilise == (deux signes égal).";
    else if (/Missing parentheses in call to 'print'/.test(m)) x = "print a besoin de parenthèses : print(\"...\")";
    else if (/invalid character/.test(m)) x = "un caractère n'est pas reconnu. Utilise les guillemets droits \" et non « » ou ’.";
    else if (/cannot assign to|cannot be assigned/.test(m)) x = "on ne peut pas ranger une valeur ici. À gauche du =, mets un nom de variable.";
    else if (/invalid decimal literal/.test(m)) x = "un nom de variable ne peut pas commencer par un chiffre.";
    else if (/Perhaps you forgot a comma/.test(m)) x = "il manque sans doute une virgule entre deux valeurs.";
    else if (/'return' outside function/.test(m)) x = "return ne peut s'utiliser qu'à l'intérieur d'une fonction (décalé sous un def).";
    else if (/f-string/.test(m)) x = "la f-string est mal écrite. Vérifie que chaque { a son }.";
    else if (/expected 'in'/.test(m)) x = "une boucle for s'écrit : for variable in séquence:";
    else x = "Python n'arrive pas à lire cette ligne. Vérifie les deux-points, les parenthèses et les guillemets.";
  } else if (t === "NameError") {
    const n = (m.match(/name '(.+?)' is not defined/) || [])[1];
    x = n ? `Python ne connaît pas « ${n} ». Vérifie l'orthographe, ou crée la variable avant de l'utiliser. Si c'est un texte, mets-le entre guillemets.`
      : "Python ne connaît pas ce nom. Vérifie l'orthographe.";
  } else if (t === "TypeError") {
    if (/can only concatenate str|unsupported operand type.*'str'|must be str, not/.test(m)) x = "tu mélanges un texte et un nombre. Convertis avec str() ou int(), ou sépare-les par une virgule dans print.";
    else if (/not callable/.test(m)) x = "tu mets des parenthèses après quelque chose qui n'est pas une fonction.";
    else if (/missing \d+ required positional argument/.test(m)) x = "il manque une valeur (un argument) quand tu appelles la fonction.";
    else if (/takes \d+ positional argument/.test(m)) x = "tu donnes trop de valeurs à la fonction.";
    else if (/'NoneType' object is not (subscriptable|iterable)|unsupported operand type.*'NoneType'/.test(m)) x = "une valeur vaut None. As-tu oublié un return dans ta fonction ?";
    else if (/has no len\(\)/.test(m)) x = "len() marche sur un texte ou une liste, pas sur un nombre.";
    else if (/does not support item assignment/.test(m)) x = "on ne peut pas modifier une lettre d'un texte. Crée plutôt un nouveau texte.";
    else if (/indices must be integers/.test(m)) x = "la position dans une liste doit être un nombre entier.";
    else x = "ces valeurs ne vont pas ensemble pour cette opération.";
  } else if (t === "ZeroDivisionError") x = "division par zéro : c'est impossible, même pour Python.";
  else if (t === "IndexError") x = "cette position n'existe pas dans la liste. Les positions commencent à 0 et vont jusqu'à len(liste) - 1.";
  else if (t === "KeyError") x = `la clé ${m} n'existe pas dans le dictionnaire.`;
  else if (t === "ValueError" && /invalid literal for int/.test(m)) x = "ce texte ne peut pas être transformé en nombre entier.";
  else if (t === "AttributeError") {
    const a = m.match(/'(\w+)' object has no attribute '(\w+)'/);
    x = a ? `« ${a[2]} » n'existe pas pour une valeur de type ${a[1]}. Vérifie l'orthographe.` : "cet élément n'existe pas. Vérifie l'orthographe.";
  } else if (t === "EOFError" || (t === "OSError" && /stdin|I\/O/.test(m))) x = "input() ne fonctionne pas encore dans les exercices. Donne directement une valeur à la variable.";
  else if (t === "RecursionError") x = "la fonction s'appelle elle-même sans jamais s'arrêter.";
  else if (t === "UnboundLocalError") x = "dans la fonction, tu utilises une variable avant de lui donner une valeur.";
  else if (t === "FileNotFoundError") x = "ce fichier n'existe pas. Vérifie son nom, ou crée-le d'abord avec open(nom, \"w\").";
  else if (t === "ModuleNotFoundError") x = "ce module n'existe pas, ou n'est pas disponible dans Tuply.";
  else if (t === "ValueError") x = "la valeur n'est pas valable pour cette opération.";
  else x = `${t} : ${m}`;
  x = x.charAt(0).toUpperCase() + x.slice(1);
  if (!err.line) return x;
  return `Ligne ${err.line} : ${/^(Python|[A-Z][a-z]+Error)/.test(x) ? x : x.charAt(0).toLowerCase() + x.slice(1)}`;
}

/* ---------- Écart entre résultat obtenu et attendu ---------- */
const norm = (s) => s.split("\n").map((l) => l.replace(/\s+$/, "")).join("\n").replace(/^\n+|\n+$/g, "");
function ecart(obtenu, attendu) {
  if (!obtenu) return "Ton programme n'affiche rien. As-tu bien utilisé print ?";
  if (obtenu.toLowerCase() === attendu.toLowerCase()) return "Presque ! Attention aux majuscules et aux minuscules.";
  const g = obtenu.split("\n"), e = attendu.split("\n");
  if (g.length !== e.length) return `Il faut afficher ${pluriel(e.length, "ligne")}, ton programme en affiche ${g.length}.`;
  const i = e.findIndex((l, k) => l !== g[k]);
  if (g[i].replace(/\s+/g, "") === e[i].replace(/\s+/g, "")) return `Ligne ${i + 1} : presque ! Attention aux espaces. On attendait « ${e[i]} ».`;
  return `Ligne ${i + 1} : on attendait « ${e[i]} », ton programme affiche « ${g[i]} ».`;
}
const sansTextes = (c) => c.replace(/#[^\n]*/g, "").replace(/("|')(?:\\.|(?!\1)[^\\\n])*\1/g, '""');
const contient = (code, mot) => (/^\w+$/.test(mot) ? new RegExp(`\\b${mot}\\b`).test(sansTextes(code)) : sansTextes(code).includes(mot));

/* ---------- Navigation ---------- */
const VUES = ["welcome", "level", "home", "module", "defis", "quetes", "ligue", "profil", "lesson", "ex", "done", "compte", "confid", "serie", "plus", "params", "avis", "admin", "vies", "vv", "jeux", "jeu", "album"];
const VUE_DOM = { defi: "ex", bac: "ex", vvp: "ex", boss: "ex", nuit: "ex" }; // un défi et le terrain de jeu réutilisent l'écran des exercices
function go(route, remplacer = false) {
  history[remplacer ? "replaceState" : "pushState"](route, "", "#" + route.v);
  render(route);
}
let vueActuelle = null;
function montrer(v) {
  VUES.forEach((x) => ($("#v-" + x).hidden = x !== v));
  // Transition d'écran (pas quand on reste sur le même écran, par exemple d'une étape à l'autre)
  if (v !== vueActuelle) { anime($("#v-" + v), "ecran-entre"); vueActuelle = v; }
  const tab = ["home", "defis", "quetes", "ligue", "profil"].includes(v);
  majPastilleQuetes();
  $("#nav").hidden = !tab;
  $$("#nav button").forEach((b) => (b.dataset.tab === v ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current")));
  scrollTo(0, 0);
}
function render(r) {
  if (!r || !(VUES.includes(r.v) || VUE_DOM[r.v])) r = { v: st.niveau === null ? "welcome" : "home" };
  document.body.classList.toggle("nuit", r.v === "nuit" || (r.v === "done" && !!r.nuit)); // Code au lit : écran tamisé
  if (window.EXTRAS_VUES && window.EXTRAS_VUES[r.v]) return window.EXTRAS_VUES[r.v](r);
  ({ welcome: () => montrer("welcome"), level: () => montrer("level"), home: vueAccueil, module: () => vueModule(r.m),
     defis: vueDefis, ligue: vueLigue, quetes: vueQuetes, profil: vueProfil, lesson: () => vueLecon(r.m, r.l, r.s), ex: () => vueExercice(r.m, r.l, r.e),
     defi: () => vueDefi(r.i), boss: () => vueBoss(r.m), done: () => vueFin(r), compte: () => vueCompte(), confid: () => montrer("confid"),
     vv: () => window.vueVraieVie(), vvp: () => window.vueProgrammeVV(r.id),
     vies: () => { majVies(); montrer("vies"); if (window.majViePub) window.majViePub(); }, serie: vueSerie, plus: vuePlus, bac: vueBac, params: vueParams, avis: vueAvis,
     admin: () => (window.vueAdmin ? window.vueAdmin(r) : go({ v: "params" }, true)) })[r.v]();
}
addEventListener("popstate", (e) => render(e.state));

/* ---------- Accueil ---------- */
function anneau(f, taille = 72) {
  const r = taille / 2 - 7, c = 2 * Math.PI * r;
  return `<svg class="ring" width="${taille}" height="${taille}" viewBox="0 0 ${taille} ${taille}" aria-hidden="true">
    <circle cx="${taille / 2}" cy="${taille / 2}" r="${r}" fill="none" stroke="rgba(255,255,255,.25)" stroke-width="9"/>
    ${f > 0 ? `<circle cx="${taille / 2}" cy="${taille / 2}" r="${r}" fill="none" stroke="#C6F432" stroke-width="9" stroke-linecap="round"
      stroke-dasharray="${c * f} ${c}" transform="rotate(-90 ${taille / 2} ${taille / 2})"/>` : ""}</svg>`;
}
function vueAccueil() {
  majVies();
  montrer("home");
  appliquerGels();
  const s = serie();
  $("#streak-pill").innerHTML = `${ICON_FLAMME}<span>${s}</span><span class="sr">${pluriel(s, "jour")} de série</span>`;
  $("#streak-pill").classList.toggle("off", !st.jours.includes(jour()));
  const enJeu = s > 0 && !st.jours.includes(jour());
  $("#streak-alert").hidden = !enJeu;
  if (enJeu) $("#streak-alert").innerHTML = `<div class="grow"><b>Ta série de ${pluriel(s, "jour")} est en jeu.</b><br>
    <span class="small">Fais une leçon ou un défi aujourd'hui pour la garder.</span></div><button class="btn lime" data-tab="defis">Défis</button>`;
  const nGel = enJeu && st.reparee !== jour() ? gelesRecents() : 0;
  if (nGel) {
    $("#streak-alert").hidden = false;
    $("#streak-alert").className = "alerte gel";
    $("#streak-alert").innerHTML = `${ICON_GEL}<div class="grow"><b>${nGel > 1 ? `${nGel} gels ont` : "Un gel a"} sauvé ta série${NB}!</b><br>
      <span class="small">Il te reste ${pluriel(st.gels, "gel")}. Fais une activité aujourd'hui pour continuer.</span></div>`;
    if (gelUtilise) setTimeout(() => son("gel"), 300);
    gelUtilise = 0;
  } else $("#streak-alert").className = "alerte";
  const xj = xpDuJour(), fo = Math.min(1, xj / st.objectif);
  const vraies = st.faites.length - st.sautes.length;
  const [humeur, phrase] = fo >= 1 ? ["joie", "Objectif du jour atteint, bravo ! Une leçon de plus ?"]
    : enJeu ? ["oups", `Ta série de ${pluriel(s, "jour")} compte sur toi aujourd'hui !`]
    : vraies <= 0 ? ["content", "Salut ! On écrit ta première ligne de Python ?"]
    : ["content", PHRASES_TUPI[new Date().getDate() % PHRASES_TUPI.length]];
  $("#home-tupi").innerHTML = tupi(humeur) + `<p class="bulle">${esc(phrase)}</p>`;
  $("#objectif").innerHTML = `<div class="grow"><div class="obj-l"><b>Objectif du jour</b><span>${Math.min(xj, st.objectif)} / ${st.objectif} XP</span></div>
    <div class="progress"><i style="width:${fo * 100}%"></i></div></div>${fo >= 1 ? `<span class="dot done">${ICON_CHECK}</span>` : ""}`;
  $("#parcours-title").textContent = P.titre;
  const p = prochaine();
  if (p) {
    const m = P.modules[p.m], l = m.lecons[p.l];
    $("#resume").innerHTML = `<div class="resume"><div class="head"><div>
      <div class="k">${st.faites.length ? "Reprendre" : "Pour commencer"}</div>
      <div class="t">${esc(l.titre)}</div>
      <div class="d">Leçon ${p.l + 1} sur ${m.lecons.length} · ${l.duree} min</div></div>
      ${anneau(modProgres(m))}</div>
      <button class="btn lime" id="resume-go">Continuer</button></div>`;
    $("#resume-go").onclick = () => go({ v: "lesson", m: p.m, l: p.l });
  } else if (BASES.some((m, i) => modFini(m) && !bossVaincu(i))) {
    const bi = BASES.findIndex((m, i) => modFini(m) && !bossVaincu(i));
    $("#resume").innerHTML = `<div class="resume"><div class="k">Fin de l'île</div><div class="t">Boss : ${esc(BOSS()[bi].nom)}</div>
      <div class="d">Bats-le pour débloquer l'île suivante · +${XP.boss} XP</div>
      <button class="btn lime" data-boss="${bi}">Affronter le boss</button></div>`;
  } else {
    $("#resume").innerHTML = `<div class="resume"><div class="t">Bravo${NB}!</div><div class="d">Tu as terminé toutes les leçons disponibles. De nouveaux modules arrivent bientôt.</div></div>`;
  }
  const cur = p ? p.m : -1;
  const ligneModule = (m, i) => {
    const fini = modFini(m), ouvert = modOuvert(i);
    let dot, sous = esc(m.sujet), cls = "";
    if (fini) dot = `<span class="dot done">${ICON_CHECK}</span>`;
    else if (i === cur) { dot = `<span class="dot cur">${i + 1}</span>`; sous += " · en cours"; cls = "cur"; }
    else if (ouvert) dot = `<span class="dot">${i + 1}</span>`;
    else { dot = `<span class="dot lock">${ICON_LOCK}</span>`; sous = m.lecons.length ? "à débloquer" : "bientôt disponible"; cls = "locked"; }
    const num = m.plus ? i - NB_BASES + 1 : i + 1, tag = m.plus ? ' <span class="tag-plus">Plus</span>' : "";
    return `<button class="row ${cls}" data-mod="${i}" ${cls === "locked" ? 'aria-disabled="true"' : ""}>${dot.replace(`>${i + 1}<`, `>${num}<`)}<span><b>${esc(m.titre)}${tag}</b><span class="s">${sous}</span></span></button>`;
  };
  const avances = P.modules.slice(NB_BASES);
  $("#modules").innerHTML = carteIles(cur) + (st.plusDemo && avances.length
    ? `<h2 class="h2 avances-titre">Modules avancés <span class="tag-plus">Plus</span></h2>` + avances.map((m, k) => ligneModule(m, NB_BASES + k)).join("")
    : `<button class="row plus-row" data-go="plus"><span class="dot plus">${ICON_PLUS}</span><span><b>Modules avancés <span class="tag-plus">Plus</span></b>
    <span class="s">Programmation objet, projets guidés · avec Tuply Plus</span></span></button>`);
}

/* ---------- Module ---------- */
function vueModule(mi) {
  const m = P.modules[mi];
  if (!m) return go({ v: "home" }, true);
  montrer("module");
  $("#mod-k").textContent = nomModule(mi);
  $("#mod-t").textContent = m.titre;
  const n = m.lecons.filter(fait).length;
  $("#mod-s").textContent = `${n} sur ${m.lecons.length} leçons terminées`;
  $("#mod-bar").style.width = modProgres(m) * 100 + "%";
  const curL = m.lecons.findIndex((l) => !fait(l));
  $("#lessons").innerHTML = m.lecons.map((l, i) => {
    const d = fait(l), c = i === curL;
    return `<button class="row ${c ? "cur" : ""}" data-lesson="${mi}:${i}"><span class="dot ${d ? "done" : c ? "cur" : ""}">${d ? ICON_CHECK : i + 1}</span>
      <span><b>${esc(l.titre)}</b><span class="s">${l.duree} min · ${pluriel(l.exercices.length, "exercice")}</span></span></button>`;
  }).join("") + ligneBoss(mi) + (mi < NB_BASES && window.TUPLY_EXTRAS ? `<button class="link plain small histoire-revoir" data-histoire="${mi}">📖 Revoir l'histoire de l'île</button>` : "");
  if (mi < NB_BASES && window.histoireAuto) window.histoireAuto(mi, "avant");
}
function ligneBoss(mi) {
  if (!aBoss(mi)) return "";
  const b = BOSS()[mi], gagne = !!(st.boss || {})[mi], pret = modFini(P.modules[mi]);
  const sous = gagne ? "Boss vaincu" : pret ? `Défi final · +${XP.boss} XP` : "Termine les leçons de l'île pour l'affronter";
  return `<button class="row boss-row ${pret ? "" : "locked"}" ${pret ? `data-boss="${mi}"` : 'aria-disabled="true"'}><span class="dot ${gagne ? "done" : pret ? "boss" : "lock"}">${gagne ? ICON_CHECK : pret ? ICON_BOSS : ICON_LOCK}</span>
    <span><b>Boss : ${esc(b.nom)}</b><span class="s">${sous}</span></span></button>`;
}
const ICON_BOSS = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21V4M5 4h11l-2 4 2 4H5"/></svg>`;
/* ---------- Carte d'aventure : les modules de base deviennent des îles ---------- */
function carteIles(cur) {
  const iles = BASES.map((m, i) => {
    const fini = modFini(m), ouvert = modOuvert(i), gagne = fini && bossVaincu(i);
    const etat = !m.lecons.length || !ouvert ? "lock" : gagne ? "done" : i === cur || fini ? "cur" : "open";
    const sous = etat === "lock" ? (m.lecons.length ? "à débloquer" : "bientôt disponible")
      : gagne ? "Île conquise" : fini ? "Boss à affronter" : `${m.lecons.filter(fait).length}/${m.lecons.length}`;
    const drapeau = aBoss(i) ? `<span class="ile-boss ${(st.boss || {})[i] ? "ok" : ""}" aria-hidden="true">${ICON_BOSS}</span>` : "";
    return `<button class="ile ${etat} ${i % 2 ? "d" : "g"}" data-mod="${i}" ${etat === "lock" ? 'aria-disabled="true"' : ""}>
      <span class="ile-rond">${etat === "done" ? ICON_CHECK : etat === "lock" ? ICON_LOCK : i + 1}${drapeau}</span>
      <span class="ile-txt"><b>${esc(m.titre)}</b><span class="s">${sous}</span></span></button>`;
  });
  return `<div class="carte-iles">${iles.join("")}</div>`;
}
function vueBoss(mi) {
  const m = P.modules[mi];
  if (!m || !aBoss(mi) || !modFini(m)) return go({ v: "home" }, true);
  const b = BOSS()[mi];
  let gain = 0, propre = false;
  afficherExercice({ type: "code", ...b }, {
    kicker: `Boss · ${b.nom}`,
    etape: [0, 1],
    reussi(p) {
      propre = p;
      st.boss = st.boss || {};
      if (!st.boss[mi]) gain += gagner(XP.boss);
      st.boss[mi] = 1;
      save();
    },
    suite() {
      marquerJour();
      save();
      const badges = verifierBadges();
      go({ v: "done", boss: mi, gain, propres: propre ? 1 : 0, n: 1, badges }, true);
    },
  });
}

/* ---------- Badges ---------- */
const BADGES = [
  { id: "premiere-lecon", titre: "Première boucle", desc: "Terminer une leçon", ok: () => st.faites.length > st.sautes.length },
  { id: "serie-3", titre: "Bien lancé", desc: "3 jours de série", ok: () => record() >= 3 },
  { id: "serie-7", titre: "Semaine complète", desc: "7 jours de série", ok: () => record() >= 7 },
  { id: "serie-30", titre: "Un mois de Python", desc: "30 jours de série", ok: () => record() >= 30 },
  { id: "autonome", titre: "Autonome", desc: "10 exercices réussis sans aide", ok: () => nbPropres() >= 10 },
  { id: "chasseur", titre: "Chasseur de bugs", desc: "10 défis réussis", ok: () => Object.keys(st.defisOk).length >= 10 },
  { id: "memoire", titre: "Bonne mémoire", desc: "5 révisions réussies", ok: () => st.revisOk >= 5 },
  { id: "xp-500", titre: "500 XP", desc: "Gagner 500 XP", ok: () => st.xp >= 500 },
  ...BASES.map((m, i) => ({ id: "module-" + (i + 1), titre: m.titre, desc: `Terminer le module ${i + 1}`, ok: () => modGagne(m), module: true })),
  { id: "parcours", titre: "Diplôme Tuply", desc: "Terminer tout le parcours", ok: () => BASES.every((m) => !m.lecons.length || modGagne(m)) },
];
function iconeBadge(b, on = true) {
  const anneau = b.module ? "#5B4BFF" : "#C6F432", point = b.module ? "#C6F432" : "#5B4BFF";
  return `<svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="21" cy="23" r="14" fill="none" stroke="${on ? anneau : "#C9C7DE"}" stroke-width="7"/>
    <circle cx="34" cy="10" r="5.5" fill="${on ? point : "#C9C7DE"}"/></svg>`;
}
function verifierBadges() {
  const nouveaux = BADGES.filter((b) => !st.badges.includes(b.id) && b.ok());
  nouveaux.forEach((b) => st.badges.push(b.id));
  if (nouveaux.length) save();
  return nouveaux.map((b) => b.id);
}

/* ---------- Profil ---------- */
function vueProfil() {
  montrer("profil");
  AMIS.msg = null; dessinerAmis(); chargerAmis();
  verifierBadges();
  $("#p-xp").textContent = st.xp;
  $("#p-streak").textContent = serie();
  $("#p-record").textContent = record();
  $("#p-done").textContent = st.faites.length;
  $("#p-propres").textContent = nbPropres();
  $("#p-defis").textContent = Object.keys(st.defisOk).length;
  $("#p-badges-n").textContent = `${st.badges.length} sur ${BADGES.length}`;
  $("#p-badges").innerHTML = BADGES.map((b) => {
    const on = st.badges.includes(b.id);
    return `<div class="badge ${on ? "" : "off"}">${iconeBadge(b, on)}<b>${esc(b.titre)}</b><span>${esc(b.desc)}</span></div>`;
  }).join("");
  $("#plus-banner").innerHTML = st.plusDemo
    ? `<b>Aperçu Tuply Plus actif</b><span>Gels, défis à volonté et statistiques débloqués sur cet appareil.</span>`
    : `<b>Passe à Tuply Plus</b><span>Plus de gels de série, défis à volonté, statistiques détaillées.</span>`;
  $("#p-stats30-box").hidden = !st.plusDemo;
  if (st.plusDemo) $("#p-stats30").innerHTML = statsXp30();
}

/* ---------- Paramètres ---------- */
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-langue]");
  if (b && b.dataset.langue !== window.TUPLY_I18N.LANG) window.choisirLangue(b.dataset.langue);
});
function vueParams() {
  $$("[data-langue]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.langue === window.TUPLY_I18N.LANG ? "true" : "false"));
  montrer("params");
  $("#sons-on").checked = st.sons !== false;
  $("#anim-on").checked = st.animations !== false;
  $("#neige-on").checked = st.neige !== false;
  $("#prm-plus").textContent = st.plusDemo ? "Accès test actif" : "Bientôt disponible";
  $$("#objectifs button").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.obj === st.objectif ? "true" : "false"));
  $("#rappel-bloc").hidden = !natif; // pas de rappel dans la version web
  if (window.majParams) window.majParams(); // version installée et mise à jour (maj.js)
  $("#rappel-on").checked = st.rappel.actif;
  $("#rappel-heure").value = st.rappel.heure;
  $("#rappel-heure-l").hidden = !st.rappel.actif;
  $("#rappel-msg").hidden = true;
  $("#alerte-serie-on").checked = st.alerteSerie !== false;
  $("#reset").textContent = "Tout recommencer à zéro";
  $("#reset").dataset.confirm = "";
  if (typeof majCarteCompte === "function") majCarteCompte();
  if (window.majReglageAnnonces) window.majReglageAnnonces();
  if (window.majAccesAdmin) window.majAccesAdmin();
}

/* ---------- Rappel quotidien (notification locale, application Android) ---------- */
const Cap = window.Capacitor;
const natif = !!(Cap && Cap.isNativePlatform && Cap.isNativePlatform());
const Notifs = natif && Cap.Plugins && Cap.Plugins.LocalNotifications;
// Rappels : une notification par jour pour les 7 prochains jours, à l'heure choisie.
// Pas de rappel aujourd'hui si tu as déjà pratiqué. Replanifié à chaque ouverture et à chaque leçon finie.
// En plus : « Série en danger » le soir (aujourd'hui si pas encore pratiqué, sinon demain soir),
// et « Fin de la ligue » le dimanche à 18 h pour les comptes connectés (réglage Amis et ligue).
const RAPPEL_IDS = [1, 2, 3, 4, 5, 6, 7, 8];
const ALERTE_SERIE_IDS = [9, 10], FIN_LIGUE_ID = 11;
async function planifierRappel() {
  if (!Notifs) return;
  try {
    await Notifs.cancel({ notifications: [...RAPPEL_IDS, ...ALERTE_SERIE_IDS, FIN_LIGUE_ID].map((id) => ({ id })) });
    const [h, m] = st.rappel.heure.split(":").map(Number), s = serie(), fait = st.jours.includes(jour());
    const liste = [];
    // Série en danger : 21 h, ou une heure après le rappel s'il est programmé tard (23 h au plus)
    if (st.alerteSerie !== false && s > 0) {
      const hAlerte = st.rappel.actif && h >= 20 ? Math.min(h + 1, 23) : 21;
      const quand = new Date(); quand.setHours(hAlerte, st.rappel.actif && h >= 20 && h < 23 ? m : 0, 0, 0);
      if (fait || quand <= new Date()) quand.setDate(quand.getDate() + 1);
      liste.push({ id: ALERTE_SERIE_IDS[0], title: window.tr("Ta série est en danger !"),
        body: window.tr(`Ta série de ${pluriel(s, "jour")} est en jeu.`) + " " + window.tr("Plus que quelques heures pour la sauver : une leçon suffit."),
        schedule: { at: quand, allowWhileIdle: true }, extra: { lien: "serie" } });
    }
    // Fin de la ligue : le dimanche à 18 h (la semaine de ligue se termine à minuit, heure de Paris)
    if (window.socialesActives && window.socialesActives() && window.emailCompte && window.emailCompte()) {
      const quand = new Date(); quand.setDate(quand.getDate() + ((7 - quand.getDay()) % 7)); quand.setHours(18, 0, 0, 0);
      if (quand <= new Date()) quand.setDate(quand.getDate() + 7);
      liste.push({ id: FIN_LIGUE_ID, title: window.tr("La ligue se termine ce soir"),
        body: window.tr("Dernières heures pour monter de division. Une leçon de plus ?"),
        schedule: { at: quand, allowWhileIdle: true }, extra: { lien: "ligue" } });
    }
    for (let d = 0; d < 7 && st.rappel.actif; d++) {
      const quand = new Date(); quand.setDate(quand.getDate() + d); quand.setHours(h, m, 0, 0);
      if (d === 0 && (fait || quand <= new Date())) continue;
      // Demain, la série vaudra encore s (si tu pratiques aujourd'hui) ou sera à sauver
      const body = s > 0
        ? window.tr(d === 0 ? `Ta série de ${pluriel(s, "jour")} t'attend. 5 minutes de Python ?` : `Ne perds pas ta série ! Une leçon de 5 minutes suffit.`)
        : window.tr("5 minutes de Python aujourd'hui ? Ta prochaine leçon t'attend.");
      liste.push({ id: RAPPEL_IDS[d], title: "Tuply", body, schedule: { at: quand, allowWhileIdle: true }, extra: { lien: "home" } });
    }
    if (liste.length) await Notifs.schedule({ notifications: liste });
  } catch (e) { console.warn("Rappel :", e); }
}
function messageRappel(t) { $("#rappel-msg").textContent = t; $("#rappel-msg").hidden = false; }
$("#rappel-on").addEventListener("change", async (e) => {
  const on = e.target.checked;
  if (on && !Notifs) {
    e.target.checked = false;
    return messageRappel(natif ? "Le module de notifications n'est pas installé dans cette version de l'app. Dans le dossier du projet : npm install, puis npx cap sync android, puis recompile."
      : "Les rappels fonctionnent dans l'application Android, pas dans un navigateur.");
  }
  if (on) {
    let perm = { display: "denied" };
    try { perm = await Notifs.requestPermissions(); } catch (err) {}
    if (perm.display !== "granted") { e.target.checked = false; return messageRappel("Autorise les notifications de Tuply dans les réglages du téléphone, puis réessaie."); }
  }
  st.rappel.actif = on;
  save();
  $("#rappel-heure-l").hidden = !on;
  await planifierRappel();
  messageRappel(on ? `Rappel programmé tous les jours à ${st.rappel.heure.replace(":", " h ")}.` : "Rappel désactivé.");
});
$("#alerte-serie-on").addEventListener("change", async (e) => {
  const on = e.target.checked;
  if (on && Notifs) {
    let perm = { display: "denied" };
    try { perm = await Notifs.requestPermissions(); } catch (err) {}
    if (perm.display !== "granted") { e.target.checked = false; return messageRappel("Autorise les notifications de Tuply dans les réglages du téléphone, puis réessaie."); }
  }
  st.alerteSerie = on;
  save();
  await planifierRappel();
});
$("#rappel-heure").addEventListener("change", async (e) => {
  if (!e.target.value) return;
  st.rappel.heure = e.target.value;
  save();
  await planifierRappel();
  if (st.rappel.actif) messageRappel(`Rappel programmé tous les jours à ${st.rappel.heure.replace(":", " h ")}.`);
});

/* ---------- Vies : 5 par jour, une erreur en leçon en coûte une. Illimitées avec Tuply Plus. ---------- */
const VIES_MAX = 5;
const viesIllimitees = () => !!st.plusDemo;
function vies() {
  if (!st.vies || st.vies.date !== jour()) st.vies = { n: VIES_MAX, date: jour() }; // rechargées chaque jour
  return st.vies.n;
}
function majVies() {
  const n = viesIllimitees() ? "∞" : String(vies());
  $$(".vies-n").forEach((e) => (e.textContent = n));
  $$(".vies").forEach((e) => e.classList.toggle("zero", n === "0"));
}
function perdreVie() {
  if (viesIllimitees()) return;
  vies();
  if (st.vies.n > 0) st.vies.n--;
  save();
  majVies();
  $$(".vies").forEach((e) => anime(e, "secoue"));
  if (st.vies.n === 0) setTimeout(() => { L = null; go({ v: "vies" }, true); }, 1400);
}
// Avant d'entrer dans une leçon : sans vie, on montre l'écran « Plus de vies »
const sansVie = () => !viesIllimitees() && vies() <= 0;

/* ---------- Leçon en cours ---------- */
let L = null; // { m, l, propres:Set, gain }
function demarrer(mi, li) {
  if (!L || L.m !== mi || L.l !== li) L = { m: mi, l: li, propres: new Set(), gain: 0 };
  return P.modules[mi] && P.modules[mi].lecons[li];
}
function barre(etape, total) { $$(".lesson-bar").forEach((b) => (b.style.width = ((etape + 1) / (total + 1)) * 100 + "%")); }
const exemples = new Map();
// Texte d'une étape : `code` en ligne, **gras**, et retours à la ligne
const fmt = (t) => esc(t || "").replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>").replace(/\n/g, "<br>");
// Les étapes d'une leçon (les anciennes leçons n'ont qu'une explication et un exemple)
const etapesDe = (l) => l.etapes || [{ texte: l.explication, code: l.exemple }];
const nbEtapes = (l) => etapesDe(l).length + l.exercices.length;
function executerExemple(cle, code, out) {
  if (exemples.has(cle)) return (out.textContent = exemples.get(cle));
  out.innerHTML = '<span class="mu">Exécution…</span>';
  Python.run(code).then((r) => {
    const t = r.out + (r.err ? (r.out ? "\n" : "") + `${r.err.type}: ${r.err.msg}` : "");
    exemples.set(cle, t);
    if (out.isConnected) out.textContent = t;
  });
}
function quizHtml(q, attr) {
  return `<div class="quiz stack"><p class="q"><b>${fmt(q.question)}</b></p>` + (q.code ? `<pre class="code">${colorer(q.code)}</pre>` : "") +
    `<div class="stack" role="radiogroup" aria-label="Réponses">` +
    q.choix.map((c, i) => `<button class="choice" role="radio" aria-checked="false" ${attr}="${i}"><span class="l">${"ABCDEF"[i]}</span><span>${fmt(c)}</span></button>`).join("") +
    `</div><div class="msg" hidden></div></div>`;
}

function vueLecon(mi, li, s = 0) {
  if (sansVie()) return go({ v: "vies" }, true);
  majVies();
  const l = demarrer(mi, li);
  if (!l) return go({ v: "home" }, true);
  const E = etapesDe(l);
  s = Math.max(0, Math.min(+s || 0, E.length - 1));
  const e = E[s], dernier = s === E.length - 1;
  montrer("lesson");
  barre(s, nbEtapes(l));
  $("#l-k").textContent = `${nomModule(mi)} · Leçon ${li + 1}`;
  $("#l-t").textContent = l.titre;
  $("#l-pts").innerHTML = E.map((_, i) => `<i class="${i < s ? "fait" : i === s ? "cur" : ""}"></i>`).join("") + `<span>Étape ${s + 1} sur ${E.length}</span>`;
  const box = $("#l-step");
  box.innerHTML = (e.texte ? `<p class="etape-txt">${fmt(e.texte)}</p>` : "") +
    (e.code ? `<pre class="code">${colorer(e.code)}</pre>` + (e.sortie === false ? "" : `<div class="panel"><div class="lbl">Résultat</div><pre class="l-out"></pre></div>`) : "") +
    (e.astuce ? `<div class="astuce">${fmt(e.astuce)}</div>` : "") +
    (e.quiz ? quizHtml(e.quiz, "data-lchoice") : "") +
    (dernier && l.retenir ? `<div class="retenir"><b>À retenir${NB}:</b> ${fmt(l.retenir)}</div>` : "");
  anime(box, "entre");
  if (e.code && e.sortie !== false) executerExemple(`${l.id}#${s}`, e.code, $(".l-out", box));
  const cleQuiz = `${l.id}#${s}`;
  L.quiz = L.quiz || new Set();
  if (e.quiz && L.quiz.has(cleQuiz)) {
    const b = $(`[data-lchoice="${e.quiz.bonne}"]`, box);
    b.classList.add("good"); b.setAttribute("aria-checked", "true");
    $$("[data-lchoice]", box).forEach((c) => (c.disabled = true));
  }
  const go_ = $("#l-go");
  go_.disabled = !!e.quiz && !L.quiz.has(cleQuiz);
  go_.textContent = !dernier ? "Continuer" : l.exercices.length ? "À toi de jouer" : "Terminer la leçon";
  go_.onclick = () => {
    son("tap");
    if (!dernier) go({ v: "lesson", m: mi, l: li, s: s + 1 }, true);
    else if (l.exercices.length) go({ v: "ex", m: mi, l: li, e: 0 }, true);
    else terminer();
  };
}
// Mini-question au milieu d'une leçon : pas d'XP, on peut réessayer
function choixEtape(t) {
  const r = history.state || {}, l = P.modules[r.m] && P.modules[r.m].lecons[r.l];
  const e = l && etapesDe(l)[Math.max(0, +r.s || 0)];
  if (!e || !e.quiz) return;
  const q = e.quiz, i = +t.dataset.lchoice, box = $("#l-step"), m = $(".quiz .msg", box);
  if (i === q.bonne) {
    t.classList.add("good"); t.setAttribute("aria-checked", "true");
    $$("[data-lchoice]", box).forEach((c) => (c.disabled = true));
    L.quiz.add(`${l.id}#${+r.s || 0}`);
    m.className = "msg ok"; m.innerHTML = `<div><b>Exact${NB}!</b>${q.explication ? `<span class="sub">${fmt(q.explication)}</span>` : ""}</div>`;
    m.hidden = false;
    son("ok"); anime(t, "rebond");
    $("#l-go").disabled = false;
  } else {
    t.classList.add("bad"); t.disabled = true;
    perdreVie();
    m.className = "msg ko"; m.innerHTML = `<div><b>Pas tout à fait.</b><span class="sub">${q.aide ? fmt(q.aide) : "Relis l'étape et essaie une autre réponse."}</span></div>`;
    m.hidden = false;
    son("ko"); anime(t, "secoue");
  }
}

/* ---------- Exercice ---------- */
let X = null; // état de l'exercice affiché : { ex, ctx, indices, reussi, choix, rates, echecs, aide }

// Planifie un exercice de leçon pour une révision (exercice raté ou solution vue)
function aReviser(cle) {
  const r = st.revis[cle];
  if (!r || r.n > 0) st.revis[cle] = { due: plusJours(1), n: 0 };
  save();
}

function vueExercice(mi, li, ei) {
  if (sansVie()) return go({ v: "vies" }, true);
  majVies();
  const l = demarrer(mi, li), ex = l && l.exercices[ei];
  if (!ex) return go({ v: "home" }, true);
  const cle = `${l.id}#${ei}`;
  afficherExercice(ex, {
    kicker: `Exercice ${ei + 1} sur ${l.exercices.length}`,
    etape: [etapesDe(l).length + ei, nbEtapes(l)],
    lecon: true, // une erreur coûte une vie
    rate: () => aReviser(cle),
    reussi(propre) {
      compter_("exo"); if (propre) compter_("propre"); if (!X.echecs && !X.aide) compter_("parfait");
      if (propre) L.propres.add(ei);
      if (!st.exos[cle]) L.gain += gagner(propre ? XP.exercice : XP.exerciceAide);
      if (propre || !st.exos[cle]) st.exos[cle] = propre ? "p" : "a";
      save();
    },
    suite() {
      if (ei + 1 < l.exercices.length) go({ v: "ex", m: mi, l: li, e: ei + 1 }, true);
      else terminer();
    },
  });
}

function afficherExercice(ex, ctx) {
  montrer("ex");
  const cv = $("#v-ex .vies"); if (cv) cv.hidden = !ctx.lecon; // les vies ne comptent qu'en leçon
  X = { ex, ctx, indices: 0, reussi: false, choix: null, rates: new Set(), echecs: 0, aide: false };
  $("#v-ex").classList.toggle("libre", !!ctx.libre);
  $("#check").hidden = !!ctx.libre;
  barre(ctx.etape[0], ctx.etape[1]);
  $("#e-k").textContent = ctx.kicker;
  $("#e-msg").hidden = true;
  $("#e-next").hidden = true;
  $("#e-actions").hidden = false;
  $("#hints").innerHTML = "";
  const qcm = ex.type === "qcm", code = !ex.type || ex.type === "code";
  $("#e-code").hidden = !code;
  $("#e-qcm").hidden = !qcm;
  $("#e-trous").hidden = ex.type !== "trous";
  $("#e-ordre").hidden = ex.type !== "ordre";
  $("#run").hidden = !code;
  $("#e-actions").classList.toggle("seul", !code);
  if (qcm) {
    $("#e-q").innerHTML = esc(ex.question);
    $("#e-qcm").innerHTML = (ex.code ? `<pre class="code">${colorer(ex.code)}</pre>` : "") +
      `<div class="stack" role="radiogroup" aria-label="Réponses">` +
      ex.choix.map((c, i) => `<button class="choice" role="radio" aria-checked="false" data-choice="${i}"><span class="l">${"ABCDEF"[i]}</span><span>${esc(c)}</span></button>`).join("") + "</div>";
    $("#check").disabled = true;
    majIndices();
  } else if (ex.type === "trous") {
    $("#e-q").textContent = ex.consigne;
    let n = 0;
    $("#e-trous").innerHTML = `<pre class="code trous">${ex.code.split("___").map((bout, i) => colorer(bout) +
      (i < ex.reponses.length ? `<input class="trou" data-trou="${n++}" size="${Math.max(3, ...[].concat(ex.reponses[i]).map((x) => x.length)) + 1}" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="Trou ${i + 1}">` : "")).join("")}</pre>` +
      `<div class="panel" hidden><div class="lbl">Console</div><pre class="t-out"></pre></div>`;
    $("#check").disabled = false;
    majIndices();
  } else if (ex.type === "ordre") {
    $("#e-q").textContent = ex.consigne;
    X.pose = [];
    X.pioche = melanger(ex.lignes.map((t, i) => i), ex.lignes.join("|"));
    if (X.pioche.every((v, i) => v === i)) X.pioche.reverse();
    dessinerOrdre();
    majIndices();
  } else {
    $("#e-q").textContent = ex.consigne;
    $("#src").value = ex.depart || "";
    $("#console").textContent = "";
    $("#check").disabled = false;
    majIndices();
    majEditeur();
  }
}

// Un essai de validation raté : au 3e essai de code raté (ou au 1er QCM raté), l'exercice part en révision
function echec() {
  X.echecs++;
  if (X.ctx.lecon) perdreVie();
  if (X.ex.type === "qcm" || X.echecs === 3) X.ctx.rate && X.ctx.rate();
}

function dire(texte, type, sous) {
  const m = $("#e-msg");
  m.className = "msg avec-tupi " + type;
  if (type === "ko") son("ko");
  m.innerHTML = tupi(type === "ok" ? "joie" : "oups", "mini") + `<div>${esc(texte)}${sous ? `<span class="sub">${esc(sous)}</span>` : ""}</div>`;
  m.hidden = false;
  m.scrollIntoView({ block: "nearest", behavior: "smooth" });
}

function reussir(sous) {
  X.reussi = true;
  marquerJour();
  X.ctx.reussi(!X.aide && !X.rates.size);
  son("ok");
  dire("Bravo, c'est juste !", "ok", sous);
  $("#e-actions").hidden = true;
  $("#e-next").hidden = false;
  $("#e-next").focus({ preventScroll: true });
}

function afficherConsole(r) {
  const c = $("#console");
  c.textContent = r.out;
  if (r.timeout) c.innerHTML += (r.out ? "\n" : "") + '<span class="err">Programme arrêté : il tournait depuis trop longtemps.</span>';
  else if (r.err && r.err.phase === "code") c.innerHTML += (r.out ? "\n" : "") + `<span class="err">${esc((r.err.line ? `Ligne ${r.err.line} · ` : "") + r.err.type + ": " + r.err.msg)}</span>`;
}

async function executer(valider) {
  const code = $("#src").value, ex = X.ex;
  $("#run").disabled = $("#check").disabled = true;
  $("#e-msg").hidden = true;
  $("#console").innerHTML = '<span class="mu">Exécution…</span>';
  const r = await Python.run(code, valider ? ex.tests : "");
  $("#run").disabled = $("#check").disabled = false;
  if (X.ex !== ex) return;
  afficherConsole(r);
  if (valider && (r.timeout || (r.err && r.err.phase === "code"))) echec();
  if (r.timeout) return dire("Ton programme ne s'arrête pas.", "ko", "Vérifie qu'une boucle while finit bien par avoir une condition fausse.");
  if (r.err && r.err.phase === "code") return dire("Python a rencontré une erreur.", "ko", expliquer(r.err));
  if (!valider) return;
  if (r.err) {
    echec();
    let t = r.err.type === "AssertionError" ? r.err.msg || "Le résultat n'est pas celui attendu." : expliquer(r.err);
    if (/renvoie None/.test(t)) t += " As-tu oublié le return ?";
    return dire("Pas tout à fait.", "ko", t);
  }
  if (ex.attendu != null && norm(r.out) !== norm(ex.attendu)) return echec(), dire("Pas tout à fait.", "ko", ecart(norm(r.out), norm(ex.attendu)));
  const manque = (ex.exige || []).filter((mot) => !contient(code, mot));
  const interdits = (ex.interdit || []).filter((mot) => contient(code, mot));
  const nom = (m) => "« " + m.replace(/\($/, "()") + " »";
  const consignes = [];
  if (manque.length) consignes.push(`d'utiliser ${manque.map(nom).join(" et ")}`);
  if (interdits.length) consignes.push(`de ne pas utiliser ${interdits.map(nom).join(" ni ")}`);
  if (consignes.length) return dire("Le résultat est bon, mais…", "ko", `La consigne demande ${consignes.join(", et ")}.`);
  reussir();
}

function majIndices() {
  const ex = X.ex, total = (ex.indices || []).length + (solutionDe(ex) ? 1 : 0), b = $("#hint-btn");
  b.hidden = X.indices >= total || X.reussi;
  const estSolution = X.indices === total - 1 && solutionDe(ex);
  b.textContent = estSolution ? `Voir la solution (${total} sur ${total})` : `Besoin d'un indice${NB}? (${X.indices + 1} sur ${total})`;
}
function montrerIndice() {
  const ex = X.ex, ind = ex.indices || [], d = document.createElement("div");
  d.className = "hint";
  if (X.indices < ind.length) d.innerHTML = `<b>Indice ${X.indices + 1}${NB}:</b> ${esc(ind[X.indices])}`;
  else {
    X.aide = true;
    X.ctx.rate && X.ctx.rate();
    d.innerHTML = `<b>Solution</b><pre>${colorer(solutionDe(ex))}</pre>` + (ex.type === "qcm" ? "" : `<button class="link">${ex.type === "trous" || ex.type === "ordre" ? "Remplir avec la solution" : "Mettre dans l'éditeur"}</button>`);
    const b = $("button", d);
    if (b) b.onclick = () => {
      if (ex.type === "trous") $$(".trou").forEach((t, i) => (t.value = [].concat(ex.reponses[i])[0]));
      else if (ex.type === "ordre") { X.pose = ex.lignes.map((_, i) => i); X.pioche = []; dessinerOrdre(); }
      else { $("#src").value = ex.solution; majEditeur(); }
    };
  }
  $("#hints").append(d);
  X.indices++;
  majIndices();
}

// Solution affichée en dernier indice, selon le genre d'exercice
function solutionDe(ex) {
  if (ex.type === "trous") { let i = 0; return ex.code.replace(/___/g, () => [].concat(ex.reponses[i++])[0]); }
  if (ex.type === "ordre") return ex.lignes.join("\n");
  return ex.type === "qcm" ? "" : ex.solution;
}
// Code à trous : on compare aux réponses prévues (espaces et guillemets ignorés), sinon on exécute pour comparer l'affichage
const normTrou = (t) => t.replace(/\s+/g, "").replace(/'/g, '"');
async function validerTrous() {
  const ex = X.ex, champs = $$(".trou"), vals = champs.map((c) => c.value);
  if (vals.some((v) => !v.trim())) return dire("Il reste un trou à remplir.", "ko");
  const bons = vals.map((v, i) => [].concat(ex.reponses[i]).some((r) => normTrou(r) === normTrou(v)));
  if (bons.every(Boolean)) return champs.forEach((c) => c.classList.add("ok")), reussir(ex.explication);
  if (ex.attendu != null) {
    let i = 0;
    const code = ex.code.replace(/___/g, () => vals[i++]);
    $("#check").disabled = true;
    const r = await Python.run(code);
    $("#check").disabled = false;
    if (X.ex !== ex) return;
    const p = $("#e-trous .panel");
    p.hidden = false;
    $(".t-out", p).textContent = r.out + (r.err ? (r.out ? "\n" : "") + `${r.err.type}: ${r.err.msg}` : "");
    if (!r.err && !r.timeout && norm(r.out) === norm(ex.attendu)) return champs.forEach((c) => c.classList.add("ok")), reussir(ex.explication);
  }
  champs.forEach((c, i) => c.classList.toggle("ko", !bons[i]));
  champs.filter((c, i) => !bons[i]).forEach((c) => anime(c, "secoue"));
  echec();
  dire("Pas tout à fait.", "ko", ex.attendu != null ? "Le programme n'affiche pas ce qui est demandé. Regarde les trous en rouge." : "Regarde les trous en rouge.");
}
// Lignes dans l'ordre : on touche une ligne pour la poser, on touche une ligne posée pour la retirer
function dessinerOrdre() {
  const ex = X.ex, ligne = (i, o) => `<button class="ligne" data-${o}="${i}">${colorer(ex.lignes[i]).replace(/^( +)/, (m) => "&nbsp;".repeat(m.length))}</button>`;
  $("#e-ordre").innerHTML = `<div class="ordre-zone code">${X.pose.length ? X.pose.map((i) => ligne(i, "pose")).join("") : '<span class="mu small">Touche les lignes dans le bon ordre.</span>'}</div>
    <div class="ordre-pioche">${X.pioche.map((i) => ligne(i, "pioche")).join("")}</div>`;
  $$("#e-ordre [data-pioche]").forEach((b) => (b.onclick = () => { son("tap"); X.pioche = X.pioche.filter((x) => x !== +b.dataset.pioche); X.pose.push(+b.dataset.pioche); dessinerOrdre(); }));
  $$("#e-ordre [data-pose]").forEach((b) => (b.onclick = () => { if (X.reussi) return; son("tap"); X.pose = X.pose.filter((x) => x !== +b.dataset.pose); X.pioche.push(+b.dataset.pose); dessinerOrdre(); }));
  $("#check").disabled = !!X.pioche.length;
}
async function validerOrdre() {
  const ex = X.ex, z = $(".ordre-zone");
  if (X.pose.every((v, i) => v === i) || ex.lignes.join("\n") === X.pose.map((i) => ex.lignes[i]).join("\n")) return z.classList.add("ok"), reussir(ex.explication);
  if (ex.attendu != null) {
    const r = await Python.run(X.pose.map((i) => ex.lignes[i]).join("\n"));
    if (X.ex !== ex) return;
    if (!r.err && !r.timeout && norm(r.out) === norm(ex.attendu)) return z.classList.add("ok"), reussir(ex.explication);
  }
  echec();
  anime(z, "secoue");
  dire("Pas dans le bon ordre.", "ko", "Touche une ligne posée pour la retirer, puis réessaie.");
}

function validerQcm() {
  const ex = X.ex, i = X.choix;
  if (i == null) return;
  const b = $(`[data-choice="${i}"]`);
  if (i === ex.bonne) {
    $$("[data-choice]").forEach((c) => (c.disabled = true));
    b.classList.add("good");
    reussir(ex.explication);
  } else {
    X.rates.add(i);
    echec();
    b.classList.add("bad");
    b.disabled = true;
    b.setAttribute("aria-checked", "false");
    X.choix = null;
    $("#check").disabled = true;
    dire("Pas tout à fait. Essaie une autre réponse.", "ko");
  }
}

/* ---------- Fin de leçon ---------- */
function terminer() {
  const m = P.modules[L.m], l = m.lecons[L.l];
  let gain = L.gain;
  st.sautes = st.sautes.filter((id) => id !== l.id);
  compter_("lecon");
  if (!fait(l)) {
    st.faites.push(l.id);
    gain += gagner(XP.lecon);
    if (modFini(m)) gain += gagner(XP.module);
  }
  marquerJour();
  save();
  const badges = verifierBadges();
  planifierRappel();
  go({ v: "done", m: L.m, l: L.l, gain, propres: L.propres.size, badges }, true);
  L = null;
}
function vueFin(r) {
  montrer("done");
  $("#d-tupi").innerHTML = tupi("joie", "hero");
  const s = serie();
  let nx = null;
  if (r.boss != null) {
    const b = BOSS()[r.boss];
    $("#d-t").textContent = `Boss vaincu${NB}!`;
    $("#d-s").textContent = P.modules[r.boss + 1] ? `${b ? b.nom : ""} · L'île suivante est ouverte.` : `${b ? b.nom : ""} · Toutes les îles sont conquises.`;
    $("#d-ex").textContent = `${r.propres}/${r.n}`;
    if (P.modules[r.boss + 1] && modOuvert(r.boss + 1)) nx = { m: r.boss + 1, l: 0 };
    if (r.son !== false && window.histoireAuto) setTimeout(() => window.histoireAuto(r.boss, "apres"), 1200);
  } else if (r.nuit) {
    $("#d-t").textContent = `Bonne nuit${NB}!`;
    $("#d-s").textContent = "Ta révision du soir est faite. À demain !";
    $("#d-ex").textContent = `${r.propres}/${r.n}`;
  } else if (r.defis) {
    $("#d-t").textContent = `Défis du jour terminés${NB}!`;
    $("#d-s").textContent = "Reviens demain pour de nouveaux défis.";
    $("#d-ex").textContent = `${r.propres}/${r.n}`;
  } else {
    const m = P.modules[r.m], l = m && m.lecons[r.l];
    if (!l) return go({ v: "home" }, true);
    $("#d-t").textContent = modFini(m) && r.l === m.lecons.length - 1 ? `Module terminé${NB}!` : `Boucle fermée${NB}!`;
    $("#d-s").textContent = `Leçon ${r.l + 1} terminée · ${l.titre}`;
    $("#d-ex").textContent = `${r.propres}/${l.exercices.length}`;
    nx = suivante(r.m, r.l);
  }
  compter($("#d-xp"), r.gain || 0, "+");
  const a = annonce || {};
  annonce = null;
  const cartes = [];
  if (a.serie) cartes.push(`<div class="annonce flamme">${ICON_FLAMME}<div><b>Série${NB}: ${pluriel(a.serie, "jour")}${NB}!</b><br><span class="small">${a.serie === 1 ? "C'est parti. Reviens demain pour la prolonger." : "Reviens demain pour la prolonger."}</span></div></div>`);
  if (a.palier) cartes.push(`<div class="annonce">${ICON_TROPHEE}<div><b>Palier de ${a.palier.n} jours atteint</b><br><span class="small">+${a.palier.xp} XP de bonus</span></div></div>`);
  if (a.gel) cartes.push(`<div class="annonce gel">${ICON_GEL}<div><b>Tu gagnes un gel de série</b><br><span class="small">Il protégera ta série si tu manques un jour.</span></div></div>`);
  if (a.objectif) cartes.push(`<div class="annonce">${ICON_CIBLE}<div><b>Objectif du jour atteint</b><br><span class="small">${st.objectif} XP aujourd'hui, bien joué.</span></div></div>`);
  if (window.nouveauxStickers) window.nouveauxStickers().slice(0, 3).forEach((x) => cartes.push(window.carteSticker(x)));
  $("#d-annonces").innerHTML = cartes.join("");
  if (r.son !== false) {
    son("fin");
    confettis();
    const suite = a.serie ? "serie" : (r.badges || []).length ? "badge" : a.objectif ? "objectif" : null;
    if (suite) setTimeout(() => son(suite), 500);
    history.replaceState({ ...r, son: false }, "", location.hash); // pas de nouveau son si on revient sur cet écran
  }
  $("#d-streak").textContent = s;
  const pleins = s === 0 ? 0 : ((s - 1) % 7) + 1, reste = 7 - pleins;
  $("#d-week").innerHTML = Array.from({ length: 7 }, (_, i) => `<i class="${i < pleins ? "" : "empty"}"></i>`).join("");
  $("#d-week-t").textContent = reste === 0 ? "Semaine complète, bravo !" : reste === 1 ? "Plus qu'un jour pour une semaine complète" : `Encore ${reste} jours pour une semaine complète`;
  $("#d-badges").innerHTML = (r.badges || []).map((id) => BADGES.find((b) => b.id === id)).filter(Boolean)
    .map((b) => `<div class="new-badge">${iconeBadge(b)}<div><b>Nouveau badge${NB}: ${esc(b.titre)}</b><br><span class="mu small">${esc(b.desc)}</span></div></div>`).join("");
  $("#d-next").hidden = !nx;
  if (nx) $("#d-next").onclick = () => go({ v: "lesson", m: nx.m, l: nx.l }, true);
  $("#d-home").textContent = r.defis || r.nuit ? "Retour aux défis" : nx ? "Retour au parcours" : "Voir le parcours";
  $("#d-home").onclick = () => go({ v: r.defis || r.nuit ? "defis" : "home" }, true);
  if (window.proposerCompte) window.proposerCompte(r);
  if (window.pubFinLecon) window.pubFinLecon(r);
}

/* ---------- Défis du jour et révisions ---------- */
const defiParId = (id) => DEFIS.find((d) => d.id === id);
const defisDispo = () => DEFIS.filter((d) => st.faites.includes(d.lecon));
const GENRES = { predire: "Prédis le résultat", bug: "Corrige le bug" };
function melanger(liste, graine) {
  let h = 0;
  for (const c of graine) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const a = liste.slice();
  for (let i = a.length - 1; i > 0; i--) { h = (h * 1103515245 + 12345) >>> 0; const j = h % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
// Choisit les défis à proposer, en variant d'un jour à l'autre :
// d'abord ceux jamais réussis et pas proposés ces 3 derniers jours, puis ceux proposés il y a le plus longtemps.
// Le tirage dépend aussi de l'appareil, pour que deux amis n'aient pas toujours les mêmes défis le même jour.
function choisirDefis(liste, n, graine) {
  if (n <= 0) return [];
  if (!st.graine) st.graine = Math.random().toString(36).slice(2, 10);
  const vus = st.defisVus || (st.defisVus = {}), auj = Date.parse(jour());
  const age = (id) => (vus[id] ? Math.round((auj - Date.parse(vus[id])) / 864e5) : 9999);
  const tri = melanger(liste, graine + st.graine).map((d) => ({ d, a: age(d.id), ok: st.defisOk[d.id] ? 1 : 0 }));
  tri.sort((x, y) => ((x.a < 3) - (y.a < 3)) || (x.ok - y.ok) || (y.a - x.a));
  const choix = tri.slice(0, n).map((x) => x.d);
  choix.forEach((d) => (vus[d.id] = jour()));
  return choix;
}
function sessionDuJour() {
  const j = jour();
  if (st.session && st.session.date === j) return st.session;
  const dues = Object.entries(st.revis).filter(([k, r]) => r.due <= j && exoParCle(k))
    .sort((a, b) => a[1].due.localeCompare(b[1].due)).slice(0, 2).map(([cle]) => ({ k: "rev", cle }));
  const tirage = choisirDefis(defisDispo(), 3 - dues.length, j);
  const refs = [...dues, ...tirage.map((d) => ({ k: "defi", id: d.id }))];
  if (!refs.length) return null;
  st.session = { date: j, refs, etat: refs.map(() => 0), gain: 0 };
  save();
  return st.session;
}
// Tuply Plus (aperçu) : une nouvelle série de 3 défis quand celle du jour est finie
function sessionBonus() {
  const S = st.session, n = (S.bonus || 0) + 1, deja = new Set(S.refs.filter((r) => r.k === "defi").map((r) => r.id));
  const dispo = defisDispo().filter((d) => !deja.has(d.id));
  const tirage = choisirDefis(dispo.length >= 3 ? dispo : defisDispo(), 3, jour() + "#" + n);
  if (!tirage.length) return false;
  st.session = { date: S.date, refs: tirage.map((d) => ({ k: "defi", id: d.id })), etat: tirage.map(() => 0), gain: 0, bonus: n };
  save();
  return true;
}
function infoRef(ref) {
  if (ref.k === "rev") {
    const e = exoParCle(ref.cle);
    return e && { ex: e.ex, titre: "Révision", sous: e.l.titre };
  }
  const d = defiParId(ref.id), l = d && exoParCle(d.lecon + "#0");
  return d && { ex: d, titre: GENRES[d.genre] || "Défi", sous: l ? l.l.titre : "" };
}
function vueDefis() {
  montrer("defis");
  const S = sessionDuJour(), box = $("#defis-jour");
  if (window.dessinerNuit) window.dessinerNuit();
  $("#df-reussis").textContent = Object.keys(st.defisOk).length;
  $("#df-revisions").textContent = Object.keys(st.revis).length;
  $("#df-dispo").textContent = defisDispo().length;
  if (!S) {
    box.innerHTML = `${tupi("dort", "moyen")}<b>Pas encore de défi</b><p class="mu">Termine ta première leçon pour débloquer tes premiers défis.</p>
      <button class="btn" data-tab="home">Aller au parcours</button>`;
    return;
  }
  const faits = S.etat.filter(Boolean).length, prochain = S.etat.findIndex((e) => !e);
  box.innerHTML = `<b>Défis du jour · ${faits} sur ${S.refs.length}</b>` + S.refs.map((ref, i) => {
    const info = infoRef(ref) || { titre: "Défi", sous: "" }, e = S.etat[i];
    return `<div class="defi-row"><span class="dot ${e ? "done" : i === prochain ? "cur" : ""}">${e ? ICON_CHECK : i + 1}</span>
      <span><b>${esc(info.titre)}</b><span class="s">${esc(info.sous)}</span></span></div>`;
  }).join("") + (prochain >= 0
    ? `<button class="btn" id="defi-go">${faits ? "Continuer" : "Commencer"}</button>`
    : `<p class="mu small">Bravo, c'est fait pour aujourd'hui. Reviens demain pour de nouveaux défis.</p>` +
      (st.plusDemo ? `<button class="btn alt" id="defi-encore">Encore 3 défis <span class="tag-plus">Plus</span></button>`
        : `<button class="link plain" data-go="plus">Envie de plus de défis${NB}? Découvre Tuply Plus</button>`));
  if (prochain >= 0) $("#defi-go").onclick = () => go({ v: "defi", i: prochain });
  dessinerRevision();
  if ($("#defi-encore")) $("#defi-encore").onclick = () => { if (sessionBonus()) go({ v: "defi", i: 0 }); };
}
// Révision intelligente (Tuply Plus) : jusqu'à 5 exercices sur tes points faibles, à la demande.
// D'abord les révisions arrivées à échéance, puis les autres exercices ratés (les plus proches d'abord),
// puis ceux réussis avec un indice ou la solution. Chaque réussite repousse la révision suivante (2, 4, 7 jours…).
function pointsFaibles() {
  const rev = Object.entries(st.revis).filter(([k]) => exoParCle(k)).sort((a, b) => a[1].due.localeCompare(b[1].due)).map(([k]) => k);
  const aides = Object.entries(st.exos).filter(([k, v]) => v === "a" && !st.revis[k] && exoParCle(k)).map(([k]) => k);
  return [...rev, ...aides];
}
function dessinerRevision() {
  const box = $("#revision-box");
  if (!box) return;
  const n = pointsFaibles().length;
  box.innerHTML = `<div class="card stack revision-carte"><b>Révision intelligente <span class="tag-plus">Plus</span></b>
    <p class="mu small">${n ? `Tuply repère les exercices que tu as ratés ou réussis avec de l'aide, et te les repropose au bon moment. ${n > 1 ? `${n} points faibles` : "1 point faible"} à revoir.` : "Pas de point faible pour l'instant : continue, Tuply les repère tout seul."}</p>
    ${!st.plusDemo ? `<button class="btn alt" data-go="plus">Découvrir Tuply Plus</button>` : n ? `<button class="btn" id="revision-go">Réviser mes points faibles</button>` : ""}</div>`;
  if ($("#revision-go")) $("#revision-go").onclick = () => {
    const refs = pointsFaibles().slice(0, 5).map((cle) => ({ k: "rev", cle }));
    st.session = { date: jour(), refs, etat: refs.map(() => 0), gain: 0, revision: true, retour: st.session && !st.session.revision ? st.session : st.session && st.session.retour };
    save();
    go({ v: "defi", i: 0 });
  };
}
function vueDefi(i) {
  const S = st.session;
  if (!S || S.date !== jour() || !S.refs[i]) return go({ v: "defis" }, true);
  const ref = S.refs[i], info = infoRef(ref);
  if (!info) { S.etat[i] = 1; save(); return go({ v: "defis" }, true); }
  if (S.etat[i]) return go({ v: "defis" }, true); // déjà fait (retour arrière) : pas de seconde récompense
  afficherExercice(info.ex, {
    kicker: `${info.titre} · ${i + 1} sur ${S.refs.length}`,
    etape: [i, S.refs.length],
    rate() { if (ref.k === "rev") { st.revis[ref.cle] = { due: plusJours(1), n: 0 }; save(); } },
    reussi(propre) {
      if (ref.k === "rev") {
        const r = st.revis[ref.cle] || { n: 0 };
        if (propre) {
          r.n++;
          st.revisOk++;
          if (r.n >= ECARTS_REVISION.length) delete st.revis[ref.cle];
          else st.revis[ref.cle] = { due: plusJours(ECARTS_REVISION[r.n]), n: r.n };
        }
        S.gain += gagner(XP.revision);
      } else {
        compter_("defi");
        if (!st.defisOk[ref.id]) S.gain += gagner(XP.defi);
        st.defisOk[ref.id] = 1;
      }
      S.etat[i] = propre ? 1 : 2;
      save();
    },
    suite() {
      const n = S.etat.findIndex((e) => !e);
      if (n >= 0) return go({ v: "defi", i: n }, true);
      marquerJour();
      if (S.retour !== undefined) st.session = S.retour || null; // fin de la révision : on retrouve les défis du jour
      save();
      const badges = verifierBadges();
      planifierRappel();
      go({ v: "done", defis: true, gain: S.gain, propres: S.etat.filter((e) => e === 1).length, n: S.refs.length, badges }, true);
    },
  });
}

/* ---------- Widgets de série sur l'écran d'accueil Android ---------- */
// Le code natif (TuplyWidgetPlugin.java) garde ces valeurs et redessine les widgets.
function majWidget() {
  const C = window.Capacitor;
  if (!C || !C.isNativePlatform || !C.isNativePlatform()) return;
  const W = (C.Plugins && C.Plugins.TuplyWidget) || (C.registerPlugin && (majWidget.p = majWidget.p || C.registerPlugin("TuplyWidget")));
  if (!W) return;
  const tous = [...joursSerie()].sort(), depuis = plusJours(-14);
  W.maj({
    serie: serie(), dernier: tous[tous.length - 1] || "", gels: st.gels,
    jours: st.jours.filter((j) => j >= depuis).join(","), geles: st.geles.filter((j) => j >= depuis).join(","),
    xp: xpDuJour(), xpDate: jour(), objectif: st.objectif,
  }).catch(() => {});
}

/* ---------- Écran Série ---------- */
const MOIS = {
  fr: ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"],
  en: ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"],
  de: ["januar", "februar", "märz", "april", "mai", "juni", "juli", "august", "september", "oktober", "november", "dezember"],
  es: ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"],
}[window.TUPLY_I18N.LANG] || [];
const JOURS_LETTRES = { fr: "LMMJVSD", en: "MTWTFSS", de: "MDMDFSS", es: "LMXJVSD" }[window.TUPLY_I18N.LANG] || "LMMJVSD";
function etatJour(j, set) {
  if (st.jours.includes(j)) return "fait";
  if (st.geles.includes(j)) return "gele";
  return j === jour() ? "auj" : j > jour() ? "futur" : "";
}
function vueSerie() {
  montrer("serie");
  appliquerGels();
  const s = serie(), auj = new Date(), today = jour();
  $("#s-n").textContent = s;
  $("#s-l").textContent = s > 1 ? "jours de série" : "jour de série";
  const [hs, ms] = st.jours.includes(today) ? [s >= 7 ? "wow" : "joie", "Tu as déjà pratiqué aujourd'hui. Reviens demain pour prolonger ta série."]
    : s ? ["oups", "Fais une leçon ou un défi aujourd'hui pour garder ta série."] : ["dort", "Ta série dort. Réveille-la avec une leçon ou un défi !"];
  $("#s-tupi").innerHTML = tupi(hs) + `<p class="bulle">${ms}</p>`;
  // Semaine en cours, du lundi au dimanche
  const lundi = new Date(auj); lundi.setDate(auj.getDate() - ((auj.getDay() + 6) % 7));
  $("#s-semaine").innerHTML = JOURS_LETTRES.split("").map((lettre, i) => {
    const d = new Date(lundi); d.setDate(lundi.getDate() + i);
    const e = etatJour(jour(d));
    return `<div class="jr ${e}"><span>${lettre}</span><i>${e === "fait" ? ICON_FLAMME : e === "gele" ? ICON_GEL : ""}</i></div>`;
  }).join("");
  $("#s-record").textContent = record();
  $("#s-gels-n").textContent = `${st.gels}/${GELS_MAX()}`;
  $("#s-xp").textContent = xpDuJour();
  // Gels
  $("#s-gels").innerHTML = `<div class="gels">${Array.from({ length: GELS_MAX() }, (_, i) => `<span class="${i < st.gels ? "on" : ""}">${ICON_GEL}</span>`).join("")}</div>
    <p class="small">Tu gagnes un gel tous les 7 jours de série (${GELS_MAX()} au maximum). Si tu manques un jour, un gel protège ta série automatiquement. Un jour gelé garde ta série, mais ne l'allonge pas.</p>` +
    (st.plusDemo ? "" : `<button class="link plain" data-go="plus">Jusqu'à 5 gels avec Tuply Plus</button>`);
  // Paliers
  const prochain = PALIERS.find((p) => p.n > s);
  $("#s-paliers").innerHTML = (prochain ? `<div><div class="obj-l"><b>Prochain palier : ${prochain.n} jours</b><span>+${prochain.xp} XP</span></div>
      <div class="progress"><i style="width:${(s / prochain.n) * 100}%"></i></div><p class="mu small">Encore ${pluriel(prochain.n - s, "jour")}.</p></div>` : "") +
    `<div class="paliers">${PALIERS.map((p) => `<span class="${st.paliers.includes(p.n) ? "on" : ""}">${st.paliers.includes(p.n) ? ICON_CHECK : ""}${p.n}${NB}j</span>`).join("")}</div>`;
  // Calendrier du mois
  const an = auj.getFullYear(), mo = auj.getMonth(), premier = new Date(an, mo, 1), nbJ = new Date(an, mo + 1, 0).getDate();
  $("#s-mois-t").setAttribute("data-notr", "");
  $("#s-mois-t").textContent = MOIS[mo][0].toUpperCase() + MOIS[mo].slice(1) + " " + an;
  let cases = JOURS_LETTRES.split("").map((l) => `<b>${l}</b>`).join("") + "<span></span>".repeat((premier.getDay() + 6) % 7);
  for (let n = 1; n <= nbJ; n++) cases += `<span class="${etatJour(jour(new Date(an, mo, n)))}">${n}</span>`;
  $("#s-mois").innerHTML = cases;
}

/* ---------- Terrain de jeu ---------- */
function vueBac() {
  afficherExercice({
    type: "code",
    consigne: "Terrain de jeu : écris le programme que tu veux, puis appuie sur Exécuter. Ton code reste sur cet appareil.",
    depart: st.bac ?? 'nom = "Tuply"\nfor i in range(3):\n    print("Bonjour", nom, i)\n',
  }, { kicker: "Terrain de jeu", etape: [0, 0], libre: true });
}



/* ---------- Missions de Tupi : du jour, de la semaine, et d'équipe avec les amis ---------- */
let gainMission = false;
function lundi(d = new Date()) { const x = new Date(d); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return jour(x); }
function mq() {
  const j = jour(), s = lundi();
  if (!st.mq) st.mq = {};
  const M = st.mq;
  if (M.j !== j) Object.assign(M, { j, cj: {}, rj: [] });
  if (M.s !== s) Object.assign(M, { s, cs: {}, rs: [], ra: false });
  return M;
}
function compter_(type, n = 1) { const M = mq(); M.cj[type] = (M.cj[type] || 0) + n; M.cs[type] = (M.cs[type] || 0) + n; }
const MISSIONS_JOUR = [
  { id: "xp", t: (n) => `Gagner ${n} XP`, n: (g) => [20, 30, 50][g % 3] },
  { id: "lecon", t: (n) => n > 1 ? `Terminer ${n} leçons` : "Terminer une leçon", n: (g) => 1 + (g % 2) },
  { id: "exo", t: (n) => `Réussir ${n} exercices`, n: (g) => [4, 5, 6][g % 3] },
  { id: "parfait", t: (n) => `Réussir ${n} exercices sans faute`, n: (g) => 2 + (g % 2) },
  { id: "propre", t: (n) => `Réussir ${n} exercices sans indice`, n: () => 3 },
  { id: "defi", t: (n) => `Relever ${n} défis`, n: () => 2 },
];
const MISSIONS_SEMAINE = [
  { id: "xp", t: (n) => `Gagner ${n} XP`, n: () => 250 },
  { id: "parfait", t: (n) => `Réussir ${n} exercices sans faute`, n: () => 20 },
  { id: "lecon", t: (n) => `Terminer ${n} leçons`, n: () => 5 },
  { id: "jours", t: (n) => `Apprendre ${n} jours différents`, n: () => 5 },
  { id: "defi", t: (n) => `Relever ${n} défis`, n: () => 8 },
];
function graine(t) { let h = 0; for (const c of t) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }
function majPastilleQuetes() { const b = $("#nav-quetes"); if (b) { const n = nbMissionsPretes(); b.hidden = !n; b.textContent = n; } }
function vueQuetes() { montrer("quetes"); dessinerMissions(); chargerEquipe(); }
function missionsDuJour() {
  const M = mq(), choix = melanger(MISSIONS_JOUR, M.j).slice(0, 3);
  return choix.map((m, i) => ({ ...m, but: m.n(graine(M.j) + i), fait: M.cj[m.id] || 0, recupere: M.rj.includes(m.id), gain: 10 }));
}
function missionsSemaine() {
  const M = mq(), joursSem = st.jours.filter((d) => d >= M.s).length;
  return melanger(MISSIONS_SEMAINE, M.s).slice(0, 3).map((m) => ({ ...m, but: m.n(), fait: m.id === "jours" ? joursSem : (M.cs[m.id] || 0), recupere: M.rs.includes(m.id), gain: 40, gel: true }));
}
const nbMissionsPretes = () => [...missionsDuJour(), ...missionsSemaine()].filter((m) => m.fait >= m.but && !m.recupere).length;
function carteMission(m, quand) {
  const f = Math.min(1, m.fait / m.but), fini = m.fait >= m.but;
  return `<div class="mission ${fini ? "finie" : ""} ${m.recupere ? "recuperee" : ""}">
    <div class="mission-txt"><b>${m.t(m.but)}</b>
      <div class="jauge" role="progressbar" aria-valuemin="0" aria-valuemax="${m.but}" aria-valuenow="${Math.min(m.fait, m.but)}"><i style="width:${f * 100}%"></i></div>
      <span class="s mu small">${Math.min(m.fait, m.but)} / ${m.but} · ${m.gain} XP${m.gel ? " + 1 gel" : ""}</span></div>
    ${m.recupere ? `<span class="mission-ok" aria-label="Récupérée">✓</span>`
      : fini ? `<button class="btn lime petit" data-mission="${quand}:${m.id}">Récupérer</button>`
      : `<span class="mission-coffre" aria-hidden="true">🎁</span>`}</div>`;
}
const EQUIPE = { etat: null, charge: false };
async function chargerEquipe() {
  if (EQUIPE.charge || !window.queteAmis) return;
  EQUIPE.charge = true;
  const r = await window.queteAmis();
  EQUIPE.charge = false;
  if (r.ok) { EQUIPE.etat = r.data; if (history.state && history.state.v === "quetes") dessinerMissions(); }
}
function dessinerMissions() {
  const box = $("#missions");
  if (!box) return;
  const M = mq(), E = EQUIPE.etat;
  const finSemaine = 7 - ((new Date().getDay() + 6) % 7);
  let equipe = "";
  if (E && E.nb_amis > 0) {
    const f = Math.min(1, E.total / E.objectif), fini = E.total >= E.objectif;
    equipe = `<h3 class="h3">Quête entre amis <span class="mu small">avec ${pluriel(E.nb_amis, "ami")}</span></h3>
      <div class="card stack mission-equipe">
        <b>Ensemble, gagnez ${E.objectif} XP cette semaine</b>
        <div class="jauge grande"><i style="width:${f * 100}%"></i></div>
        <span class="s mu small">${E.total} / ${E.objectif} XP · récompense : 50 XP + 1 gel</span>
        <div class="equipe">${E.membres.map((x) => `<span class="${x.moi ? "moi" : ""}">${echapper(x.pseudo)} <b>${x.xp}</b></span>`).join("")}</div>
        ${M.ra ? `<span class="mission-ok">✓ Récompense récupérée</span>` : fini ? `<button class="btn lime" data-mission="equipe:equipe">Récupérer la récompense</button>` : ""}
      </div>`;
  } else if (window.emailCompte && window.emailCompte()) {
    equipe = `<div class="card stack mission-equipe vide"><b>Quête entre amis</b><p class="mu small">Ajoute des amis dans ton Profil pour relever une quête à plusieurs chaque semaine.</p>
      <button class="btn alt petit" data-tab="profil">Ajouter des amis</button></div>`;
  }
  box.innerHTML = `<div class="missions-tete">${tupi(nbMissionsPretes() ? "joie" : "content", "mini")}<div><b>Les quêtes de Tupi</b>
      <span class="s mu small">De nouvelles quêtes chaque jour et chaque lundi. Récompenses en XP et en gels de série.</span></div></div>
    <h3 class="h3">Aujourd'hui</h3><div class="card missions-liste">${missionsDuJour().map((m) => carteMission(m, "jour")).join("")}</div>
    <h3 class="h3">Cette semaine <span class="mu small">· ${finSemaine === 1 ? "dernier jour" : `encore ${finSemaine} jours`}</span></h3>
    <div class="card missions-liste">${missionsSemaine().map((m) => carteMission(m, "semaine")).join("")}</div>
    ${equipe}`;
  $$("#missions .mission").forEach((x, i) => x.style.setProperty("--i", i));
}
function recupererMission(cle) {
  const [quand, id] = cle.split(":"), M = mq();
  let xp = 0, gel = false;
  if (quand === "jour") { const m = missionsDuJour().find((x) => x.id === id); if (!m || m.recupere || m.fait < m.but) return; M.rj.push(id); xp = m.gain; }
  else if (quand === "semaine") { const m = missionsSemaine().find((x) => x.id === id); if (!m || m.recupere || m.fait < m.but) return; M.rs.push(id); xp = m.gain; gel = true; }
  else { const E = EQUIPE.etat; if (!E || M.ra || E.total < E.objectif) return; M.ra = true; xp = 50; gel = true; }
  gainMission = true; gagner(xp); gainMission = false;
  let gelOk = false;
  if (gel) gelOk = gagnerGel();
  save(); son("badge"); confettis();
  dessinerMissions(); majPastilleQuetes();
  const msg = document.createElement("div");
  msg.className = "msg ok mission-msg";
  msg.textContent = `+${xp} XP${gelOk ? " et 1 gel de série" : gel ? " (tes gels sont déjà au maximum)" : ""} !`;
  $("#missions").prepend(msg);
}
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-mission]");
  if (t) recupererMission(t.dataset.mission);
});

/* ---------- Ligue de la semaine (classement calculé par Supabase) ---------- */
const DIVISIONS = [
  { nom: "Octet", c: "#9AA0B8" }, { nom: "Variable", c: "#5FB8A5" }, { nom: "Boucle", c: "#4C9BE8" },
  { nom: "Fonction", c: "#5B4BFF" }, { nom: "Classe", c: "#A04BE0" }, { nom: "Module", c: "#E0558A" },
  { nom: "Algorithme", c: "#F08A2C" }, { nom: "Légende", c: "#C6A400" },
];
const LIGUE = { etat: null, charge: false, erreur: null };
function blason(d, taille = 56) {
  const D = DIVISIONS[d - 1];
  return `<svg width="${taille}" height="${taille}" viewBox="0 0 56 56" aria-hidden="true"><path d="M28 3l21 8v15c0 14-9 23-21 27C16 49 7 40 7 26V11z" fill="${D.c}"/>
    <path d="M28 9l15 6v11c0 10-6 17-15 20-9-3-15-10-15-20V15z" fill="rgba(255,255,255,.18)"/>
    <text x="28" y="35" text-anchor="middle" font-size="18" font-weight="700" fill="#fff" font-family="Space Grotesk, sans-serif">${d}</text></svg>`;
}
function finDans(fin) {
  const ms = new Date(fin) - Date.now(), h = Math.max(0, Math.floor(ms / 3600000));
  return h >= 24 ? `Fin dans ${pluriel(Math.floor(h / 24), "jour")}` : `Fin dans ${pluriel(h, "heure")}`;
}
async function chargerLigue() {
  if (LIGUE.charge || !window.ligueEtat) return;
  LIGUE.charge = true;
  const r = await window.ligueEtat();
  LIGUE.charge = false;
  if (r.ok) { LIGUE.etat = r.etat; LIGUE.erreur = null; } else LIGUE.erreur = r.erreur;
  if (history.state && history.state.v === "ligue") vueLigue(true);
}
function vueLigue(dejaCharge) {
  montrer("ligue");
  const tete = $("#ligue-tete"), corps = $("#ligue-corps");
  if (!window.ligueEtat || !window.emailCompte || !window.emailCompte()) {
    tete.innerHTML = "";
    corps.innerHTML = `<div class="card stack vide-ligue">${tupi("wow", "moyen")}<b>Rejoins la ligue de la semaine</b>
      <p class="mu">Chaque semaine, affronte jusqu'à 29 autres apprentis avec tes XP. Les 7 premiers montent de division, les 5 derniers redescendent.</p>
      <p class="mu small">Il faut un compte pour apparaître au classement.</p>
      <button class="btn" data-go="compte">Créer un compte ou me connecter</button></div>`;
    return;
  }
  if (dejaCharge !== true) chargerLigue();
  const E = LIGUE.etat;
  if (!E) {
    tete.innerHTML = "";
    corps.innerHTML = LIGUE.erreur ? `<div class="msg ko">${LIGUE.erreur}</div>` : `<p class="mu">Chargement du classement…</p>`;
    return;
  }
  const d = E.division, D = DIVISIONS[d - 1], m = E.membres, n = m.length;
  const nbMonte = d < 8 ? 7 : 0, nbDescend = n >= 10 && d > 1 ? 5 : 0;
  tete.innerHTML = `<div class="ligue-tete" style="--div:${D.c}">${blason(d)}<div><small>Division ${d} sur 8</small><b>Ligue ${D.nom}</b>
    <span class="mu small">${finDans(E.fin)}</span></div></div>
    <div class="ligue-echelle" aria-label="Les 8 divisions">${DIVISIONS.map((x, i) => `<span class="${i + 1 === d ? "ici" : i + 1 < d ? "passe" : ""}" style="--div:${x.c}" title="${x.nom}"></span>`).join("")}</div>
    ${E.resultat ? `<div class="msg ${E.resultat === "descend" ? "info" : "ok"} ligue-res">${E.resultat === "monte" ? `Bravo, tu es monté en ligue ${D.nom} !` : E.resultat === "descend" ? `Tu es redescendu en ligue ${D.nom}. Tu peux remonter dès cette semaine.` : `Tu restes en ligue ${D.nom} cette semaine.`}</div>` : ""}`;
  if (!n) {
    corps.innerHTML = `<div class="card stack vide-ligue">${tupi("content", "moyen")}<b>Gagne des XP pour entrer dans la course</b>
      <p class="mu">Termine une leçon ou un défi : tu rejoindras un groupe de ta division pour la semaine.</p>
      <button class="btn" data-tab="home">Aller au parcours</button></div>`;
    return;
  }
  let html = "";
  m.forEach((j, i) => {
    const rang = i + 1, zone = rang <= nbMonte ? "monte" : rang > n - nbDescend ? "descend" : "reste";
    if (nbMonte && rang === nbMonte + 1) html += `<div class="ligue-sep monte">▲ Zone de promotion au-dessus</div>`;
    if (nbDescend && rang === n - nbDescend + 1) html += `<div class="ligue-sep descend">▼ Zone de relégation</div>`;
    html += `<div class="ligue-ligne ${zone}${j.moi ? " moi" : ""}"><span class="rang">${rang}</span><span class="nom">${echapper(j.pseudo)}${j.moi ? " <small>(toi)</small>" : ""}</span><span class="xp">${j.xp} XP</span></div>`;
  });
  corps.innerHTML = `<div class="card ligue-liste">${html}</div>
    <p class="mu small">Les 7 premiers montent, les 5 derniers descendent (à partir de 10 joueurs), les autres restent. Le classement s'arrête dimanche à minuit.</p>`;
  $$("#ligue-corps .ligue-ligne").forEach((x, i) => x.style.setProperty("--i", Math.min(i, 15)));
}
function echapper(t) { return String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]); }


/* ---------- Amis (Profil) : ajout par pseudo, géré par Supabase ---------- */
const AMIS = { liste: null, charge: false, msg: null };
async function chargerAmis() {
  if (AMIS.charge || !window.amis) return;
  AMIS.charge = true;
  const r = await window.amis.liste();
  AMIS.charge = false;
  if (r.ok) AMIS.liste = r.data; else AMIS.msg = { cls: "ko", t: r.erreur };
  dessinerAmis();
  majPastilleProfil();
}
// Pastille sur l'onglet Profil : le nombre de demandes d'ami reçues
function majPastilleProfil() {
  const b = $("#nav-profil");
  if (!b) return;
  const connecte = window.amis && window.emailCompte && window.emailCompte();
  const n = connecte && AMIS.liste ? AMIS.liste.recues.length : 0;
  b.hidden = !n; b.textContent = n;
}
// Appelée à la connexion et quand une notification d'ami arrive
window.rafraichirAmis = () => {
  if (!(window.emailCompte && window.emailCompte())) { AMIS.liste = null; majPastilleProfil(); return; }
  chargerAmis();
};
function dessinerAmis() {
  const box = $("#p-amis");
  if (!box) return;
  const connecte = window.amis && window.emailCompte && window.emailCompte();
  if (!connecte) {
    $("#p-amis-n").textContent = "";
    box.innerHTML = `<div class="card stack amis-vide"><p class="mu">Ajoute tes amis avec leur pseudo pour suivre leurs XP et leur ligue.</p>
      <button class="btn alt" data-go="compte">Créer un compte ou me connecter</button></div>`;
    return;
  }
  const L = AMIS.liste || { amis: [], recues: [], envoyees: [] };
  $("#p-amis-n").textContent = L.amis.length ? `${L.amis.length}` : "";
  const ligne = (a) => `<div class="ami"><span class="ami-av" style="--div:${DIVISIONS[(a.division || 1) - 1].c}">${echapper((a.pseudo || "?").slice(0, 1).toUpperCase())}</span>
    <span class="ami-nom"><b>${echapper(a.pseudo)}</b><span class="s mu small">Ligue ${DIVISIONS[(a.division || 1) - 1].nom} · ${a.xp_semaine} XP cette semaine</span></span>
    <span class="ami-xp">${a.xp} XP</span><button class="icon petit" data-ami-retirer="${a.id}" aria-label="Retirer ${echapper(a.pseudo)}">✕</button></div>`;
  box.innerHTML = `<form class="card stack amis-ajout" id="amis-form">
      <label for="amis-pseudo"><b>Ajouter un ami</b></label>
      <div class="amis-champ"><input id="amis-pseudo" maxlength="30" autocomplete="off" placeholder="Son pseudo"><button class="btn" id="amis-go">Ajouter</button></div>
      ${AMIS.msg ? `<div class="msg ${AMIS.msg.cls}">${AMIS.msg.t}</div>` : ""}
    </form>
    ${L.recues.length ? `<div class="card stack"><b>Demandes reçues</b>${L.recues.map((d) => `<div class="ami"><span class="ami-nom"><b>${echapper(d.pseudo)}</b><span class="s mu small">veut être ton ami</span></span>
      <button class="btn petit" data-ami-oui="${d.id}">Accepter</button><button class="btn alt petit" data-ami-non="${d.id}">Refuser</button></div>`).join("")}</div>` : ""}
    ${L.amis.length ? `<div class="card amis-liste">${L.amis.map(ligne).join("")}</div>`
      : AMIS.liste ? `<p class="mu small">Pas encore d'ami. Demande-leur leur pseudo (dans Profil › Paramètres › Compte).</p>` : `<p class="mu small">Chargement…</p>`}
    ${L.envoyees.length ? `<p class="mu small">En attente : ${L.envoyees.map((d) => `${echapper(d.pseudo)} <button class="link" data-ami-retirer="${d.id}">annuler</button>`).join(", ")}</p>` : ""}`;
  $$("#p-amis .ami").forEach((x, i) => x.style.setProperty("--i", Math.min(i, 12)));
  $("#amis-form").onsubmit = async (e) => {
    e.preventDefault();
    const v = $("#amis-pseudo").value.trim();
    if (!v) return;
    $("#amis-go").disabled = true;
    const r = await window.amis.demander(v);
    AMIS.msg = { cls: r.ok ? "ok" : "ko", t: r.texte };
    if (r.ok) son("ok"); else son("ko");
    await chargerAmis();
  };
}
document.addEventListener("click", async (e) => {
  const t = e.target.closest("[data-ami-oui],[data-ami-non],[data-ami-retirer]");
  if (!t || !window.amis) return;
  t.disabled = true;
  const d = t.dataset;
  if (d.amiOui) await window.amis.repondre(d.amiOui, true);
  else if (d.amiNon) await window.amis.repondre(d.amiNon, false);
  else await window.amis.retirer(d.amiRetirer);
  AMIS.msg = null;
  chargerAmis();
});

/* ---------- Tuply Plus (maquette : aucun paiement) ---------- */
let offre = "an";
function vuePlus() {
  montrer("plus");
  $("#plus-tupi").innerHTML = tupi("wow", "moyen");
  $("#plus-code-box").hidden = !!st.plusCode;
  $("#plus-msg").hidden = true;
  $$("[data-offre]").forEach((b) => b.setAttribute("aria-checked", b.dataset.offre === offre ? "true" : "false"));
}
document.addEventListener("click", (e) => {
  const o = e.target.closest("[data-offre]");
  if (o) { offre = o.dataset.offre; son("tap"); vuePlus(); }
});
$("#plus-code-go").onclick = async () => {
  const m = $("#plus-msg"), btn = $("#plus-code-go"), code = $("#plus-code").value.trim();
  const dire = (cls, html) => { m.className = "msg " + cls; m.innerHTML = html; m.hidden = false; anime(m, "pop"); };
  if (!code) return dire("info", "Entre le code d'accès.");
  if (!window.activerPlus) return dire("ko", "L'accès test n'est pas disponible sur cette version.");
  btn.disabled = true;
  const r = await window.activerPlus(code);
  btn.disabled = false;
  if (r.ok) {
    st.plusDemo = true; st.plusCode = true; save(); son("badge");
    $("#plus-code").value = "";
    dire("ok", "Tuply Plus est activé pour tes tests.");
  } else { dire("ko", r.erreur); son("ko"); }
};
function statsXp30() {
  const jours = Array.from({ length: 30 }, (_, i) => plusJours(i - 29)), vals = jours.map((j) => st.xpJours[j] || 0);
  const max = Math.max(st.objectif, ...vals), total = vals.reduce((a, b) => a + b, 0);
  return `<div class="barres" role="img" aria-label="XP gagnés chaque jour sur 30 jours">${vals.map((v, i) =>
    `<i class="${v >= st.objectif ? "ok" : ""}" style="height:${Math.max(3, (v / max) * 100)}%" title="${jours[i]} : ${v} XP"></i>`).join("")}
    <span class="ligne" style="bottom:${(st.objectif / max) * 100}%"></span></div>
    <div class="obj-l mu small"><span>Il y a 30 jours</span><span>Aujourd'hui</span></div>
    <p class="small">${total} XP sur 30 jours · objectif atteint ${pluriel(vals.filter((v) => v >= st.objectif).length, "jour")}</p>`;
}

/* ---------- Confettis ---------- */
function confettis() {
  if (animsOff()) return;
  const box = document.createElement("div"), couleurs = ["#5B4BFF", "#C6F432", "#14162B", "#FF8A3D", "#9C92FF"];
  box.className = "confettis";
  for (let i = 0; i < 60; i++) {
    const c = document.createElement("i");
    c.style.cssText = `left:${Math.random() * 100}%;background:${couleurs[i % 5]};animation-delay:${Math.random() * 0.4}s;` +
      `animation-duration:${1.6 + Math.random() * 1.2}s;--x:${Math.random() * 160 - 80}px;--r:${Math.random() * 720}deg`;
    box.append(c);
  }
  document.body.append(box);
  setTimeout(() => box.remove(), 3500);
}

/* ---------- Réglages : sons et objectif ---------- */
$("#sons-on").onchange = (e) => { st.sons = e.target.checked; save(); son("ok"); };
$("#anim-on").onchange = (e) => { st.animations = e.target.checked; save(); majAnims(); if (window.majNoel) majNoel(); };
$("#neige-on").onchange = (e) => { st.neige = e.target.checked; save(); if (window.majNoel) majNoel(); };

/* ---------- Avis pour le développeur ---------- */
const AVIS = { type: null, note: null };
function vueAvis() {
  montrer("avis");
  AVIS.type = null; AVIS.note = null;
  $$("[data-atype]").forEach((b) => b.setAttribute("aria-checked", "false"));
  $$("[data-anote]").forEach((b) => b.classList.remove("on"));
  $("#a-msg").value = "";
  $("#a-retour").hidden = true;
  $("#a-go").disabled = false;
  const mail = window.emailCompte && window.emailCompte();
  if (mail && !$("#a-email").value) $("#a-email").value = mail;
}
$("#a-type").onclick = (e) => {
  const b = e.target.closest("[data-atype]");
  if (!b) return;
  AVIS.type = b.dataset.atype;
  $$("[data-atype]").forEach((x) => x.setAttribute("aria-checked", x === b ? "true" : "false"));
  son("tap");
};
$("#a-note").onclick = (e) => {
  const b = e.target.closest("[data-anote]");
  if (!b) return;
  AVIS.note = +b.dataset.anote;
  $$("[data-anote]").forEach((x) => x.classList.toggle("on", +x.dataset.anote <= AVIS.note));
  anime(b, "rebond");
  son("tap");
};
$("#a-form").onsubmit = async (e) => {
  e.preventDefault();
  const m = $("#a-retour"), dire_ = (t, type) => { m.className = "msg " + type; m.textContent = t; m.hidden = false; };
  const message = $("#a-msg").value.trim(), email = $("#a-email").value.trim();
  if (!AVIS.type) return dire_("Choisis d'abord le sujet de ton message.", "ko");
  if (message.length < 3) return dire_("Écris quelques mots pour expliquer.", "ko");
  if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return dire_("Cette adresse e-mail ne semble pas valide.", "ko");
  if (!window.envoyerAvis) return dire_("L'envoi d'avis n'est pas activé dans cette version de Tuply.", "ko");
  $("#a-go").disabled = true;
  const err = await window.envoyerAvis({ type: AVIS.type, note: AVIS.note, message, contact: email || null,
    version: $("#version").textContent.replace(/^.*version\s*/, ""), plateforme: natif ? "android" : "web" });
  $("#a-go").disabled = false;
  if (err) return dire_(err, "ko");
  dire_("Merci ! Ton avis a bien été envoyé.", "ok");
  son("badge");
  $("#a-msg").value = "";
};
$("#objectifs").onclick = (e) => {
  const b = e.target.closest("[data-obj]");
  if (!b) return;
  st.objectif = +b.dataset.obj;
  save();
  son("tap");
  $$("#objectifs button").forEach((x) => x.setAttribute("aria-pressed", x === b ? "true" : "false"));
};

/* ---------- Éditeur de code ---------- */
const src = $("#src"), hl = $("#hl"), gutter = $("#gutter");
function majEditeur() {
  hl.innerHTML = colorer(src.value) + "\n";
  const n = src.value.split("\n").length;
  gutter.textContent = Array.from({ length: n }, (_, i) => i + 1).join("\n");
  src.style.height = "auto";
  src.style.height = src.scrollHeight + "px";
  hl.style.transform = `translateX(${-src.scrollLeft}px)`;
}
function inserer(texte) {
  const s = src.selectionStart;
  src.setRangeText(texte, s, src.selectionEnd, "end");
  majEditeur();
}
let saveBac = null;
src.addEventListener("input", () => {
  majEditeur();
  if (X && X.ctx.vv) { st.vvCode = st.vvCode || {}; st.vvCode[X.ctx.vv] = src.value; clearTimeout(saveBac); saveBac = setTimeout(save, 800); }
  else if (X && X.ctx.libre) { st.bac = src.value; clearTimeout(saveBac); saveBac = setTimeout(save, 800); }
});
src.addEventListener("scroll", () => (hl.style.transform = `translateX(${-src.scrollLeft}px)`));
src.addEventListener("beforeinput", (e) => {
  const v = src.value, s = src.selectionStart;
  const debut = v.lastIndexOf("\n", s - 1) + 1, avant = v.slice(debut, s);
  if (e.inputType === "insertLineBreak" || e.inputType === "insertParagraph") {
    // Retour à la ligne : on garde le décalage, et on l'augmente après « : »
    e.preventDefault();
    let ind = avant.match(/^ */)[0];
    if (/:\s*$/.test(avant)) ind += "    ";
    inserer("\n" + ind);
  } else if (e.inputType === "deleteContentBackward" && s === src.selectionEnd && avant.length && /^ +$/.test(avant)) {
    // Retour arrière dans le décalage : on enlève 4 espaces d'un coup
    e.preventDefault();
    const k = avant.length % 4 || 4;
    src.setRangeText("", s - k, s, "end");
    majEditeur();
  }
});
const TOUCHES = [["Tab", "    "], [":", ":"], ["(", "("], [")", ")"], ['"', '"'], ["[", "["], ["]", "]"]];
TOUCHES.forEach(([lib, txt]) => {
  const b = document.createElement("button");
  b.textContent = lib;
  b.setAttribute("aria-label", lib === "Tab" ? "Insérer 4 espaces" : "Insérer " + lib);
  if (lib === "Tab") b.className = "wide";
  b.addEventListener("pointerdown", (e) => e.preventDefault()); // garde le clavier ouvert
  b.addEventListener("click", () => { son("tap"); inserer(txt); });
  $("#keys").append(b);
});

/* ---------- Clics ---------- */
$("#run").onclick = () => executer(false);
$("#check").onclick = () => (X.ex.type === "qcm" ? validerQcm() : X.ex.type === "trous" ? validerTrous() : X.ex.type === "ordre" ? validerOrdre() : executer(true));
$("#e-next").onclick = () => X.ctx.suite();
$("#hint-btn").onclick = montrerIndice;
$("#reset").onclick = (e) => {
  const b = e.currentTarget;
  if (!b.dataset.confirm) { b.dataset.confirm = "1"; b.textContent = "Appuie encore pour tout effacer"; return; }
  st = ETAT_VIDE();
  save();
  planifierRappel();
  go({ v: "welcome" }, true);
};

document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-go],[data-lvl],[data-mod],[data-lesson],[data-tab],[data-back],[data-close],[data-choice],[data-lchoice],[data-boss]");
  if (!t) return;
  if (t.tagName === "A") e.preventDefault();
  const d = t.dataset;
  if (d.go) go({ v: d.go }, $("#v-welcome").hidden === false);
  else if (d.lvl) {
    st.niveau = +d.lvl;
    const jusqua = [0, 1, 3][st.niveau];
    P.modules.slice(0, jusqua).forEach((m) => m.lecons.forEach((l) => { if (!fait(l)) { st.faites.push(l.id); st.sautes.push(l.id); } }));
    save();
    go({ v: "home" }, true);
  } else if (d.mod) { if (!t.classList.contains("locked") && !t.getAttribute("aria-disabled")) go({ v: "module", m: +d.mod }); }
  else if (d.boss) go({ v: "boss", m: +d.boss });
  else if (d.lesson) { const [m, l] = d.lesson.split(":").map(Number); go({ v: "lesson", m, l }); }
  else if (d.tab) go({ v: d.tab }, true);
  else if ("back" in d) retour();
  else if ("close" in d) sortir();
  else if (d.lchoice != null && !t.disabled) choixEtape(t);
  else if (d.choice != null && !t.disabled) {
    $$("[data-choice]").forEach((c) => c.setAttribute("aria-checked", c === t ? "true" : "false"));
    X.choix = +d.choice;
    son("tap");
    $("#check").disabled = false;
  }
});
function sortir() {
  // On revient à l'écran d'où l'on vient (accueil, module ou défis).
  L = null;
  history.back();
}
// Retour arrière : flèche de l'application et bouton retour d'Android
function retour() {
  const s = history.state || {};
  if (s.v === "ex") {
    const l = P.modules[s.m] && P.modules[s.m].lecons[s.l];
    go(s.e > 0 ? { v: "ex", m: s.m, l: s.l, e: s.e - 1 } : { v: "lesson", m: s.m, l: s.l, s: l ? etapesDe(l).length - 1 : 0 }, true);
  }
  else if (s.v === "lesson" && s.s > 0) go({ ...s, s: s.s - 1 }, true);
  else if (s.v === "home" || s.v === "welcome" || !s.v) { if (natif && Cap.Plugins.App) Cap.Plugins.App.exitApp(); }
  else if (s.v === "defis" || s.v === "profil" || s.v === "done") go({ v: "home" }, true);
  else if (s.v === "level" && st.niveau === null) go({ v: "welcome" }, true);
  else sortir();
}
if (natif && Cap.Plugins.App) Cap.Plugins.App.addListener("backButton", retour);

/* ---------- Démarrage ---------- */
// L'ancien aperçu Plus sans code est désactivé.
if (st.plusDemo && !st.plusCode) { st.plusDemo = false; st.gels = Math.min(st.gels, GELS_MAX()); save(); }
majAnims();
matchMedia("(prefers-reduced-motion: reduce)").addEventListener?.("change", majAnims);
Python.start();
setTimeout(majWidget, 1500);
$("#w-tupi").innerHTML = tupi("joie", "grand");
appliquerGels();
verifierBadges();
planifierRappel();
history.replaceState({ v: st.niveau === null ? "welcome" : "home" }, "", "#");
render(history.state);
