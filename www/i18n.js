/*
  Tuply : traduction de l'interface (anglais, allemand, espagnol). Le français reste la langue de référence.

  - La langue vient du choix fait dans les Paramètres, sinon de la langue de l'appareil.
  - Les textes de l'interface sont traduits à l'affichage : chaque texte français affiché est cherché dans
    le dictionnaire (i18n/ui-xx.js). Les nombres sont remplacés par # et les parties variables par {}.
  - Le contenu des cours est traduit à part (i18n/cours-xx.js), en remplaçant les champs des leçons.
  - Le code (éditeur, console, exemples) n'est jamais touché par la traduction de l'interface.
*/
(function () {
  const LANGUES = { fr: "Français", en: "English", de: "Deutsch", es: "Español" };
  const choisie = localStorage.getItem("tuply.langue");
  const appareil = (navigator.languages && navigator.languages[0] || navigator.language || "fr").slice(0, 2).toLowerCase();
  const LANG = LANGUES[choisie] ? choisie : LANGUES[appareil] ? appareil : "en";
  document.documentElement.lang = LANG;

  window.TUPLY_I18N = { LANG, LANGUES, ui: {}, cours: null };
  window.choisirLangue = (l) => { localStorage.setItem("tuply.langue", l); location.reload(); };

  // Les dictionnaires de la langue choisie sont chargés juste après ce fichier.
  if (LANG !== "fr") {
    const v = ((document.currentScript && document.currentScript.src) || "").split("?")[1];
    const q = v ? "?" + v : "";
    document.write(`<script src="i18n/ui-${LANG}.js${q}"><\/script><script src="i18n/cours-${LANG}.js${q}"><\/script>`);
  }

  const norm = (t) => t.replace(/\s+/g, " ").trim();
  let exact = null, motifs = null;
  function preparer() {
    if (exact) return;
    const D = window.TUPLY_I18N.ui || {};
    exact = new Map(); motifs = [];
    for (const [fr, tr] of Object.entries(D)) {
      const k = norm(fr);
      if (k.includes("{}")) {
        const re = new RegExp("^" + k.split("{}").map((p) => p.replace(/[.*+?^$()|[\]\\]/g, "\\$&").replace(/#/g, "(\\d+(?:[.,]\\d+)?)")).join("(.+?)") + "$");
        const ordre = [];
        k.replace(/\{\}|#/g, (m) => ordre.push(m));
        motifs.push({ re, tr, ordre, long: k.length });
      } else exact.set(k, tr);
    }
    motifs.sort((a, b) => b.long - a.long);
  }

  // Traduit un texte français : correspondance exacte (nombres remplacés par #), puis motifs avec {}.
  function tr(texte) {
    if (window.TUPLY_I18N.LANG === "fr" || !texte) return texte;
    preparer();
    const n = norm(texte);
    if (!n || !/[A-Za-zÀ-ÿ]/.test(n)) return texte;
    const nombres = [];
    const cle = n.replace(/\d+(?:[.,]\d+)?/g, (x) => (nombres.push(x), "#"));
    let t = exact.get(cle);
    if (t != null) {
      let i = 0;
      t = t.replace(/#/g, () => (nombres[i] != null ? nombres[i++] : "#"));
      return garderEspaces(texte, t);
    }
    for (const m of motifs) {
      const r = n.match(m.re);
      if (!r) continue;
      const vals = r.slice(1);
      const morceaux = { "{}": [], "#": [] };
      m.ordre.forEach((o, i) => morceaux[o].push(o === "{}" ? tr(vals[i]) : vals[i]));
      const res = m.tr.replace(/\{\}|#/g, (o) => morceaux[o].shift() ?? "");
      return garderEspaces(texte, res);
    }
    return texte;
  }
  const garderEspaces = (orig, t) => (/^\s/.test(orig) ? " " : "") + t + (/\s$/.test(orig) ? " " : "");
  window.tr = tr;

  // Ne jamais traduire le code, les saisies, ni le contenu des cours (traduit à part)
  const EXCLUS = "script,style,pre,code,textarea,input,.code,.console,.editor,#src,#console,[data-notr]";
  const ATTRS = ["aria-label", "placeholder", "title", "alt"];
  function traduireNoeud(n) {
    if (n.nodeType === 3) {
      const p = n.parentElement;
      if (!p || p.closest(EXCLUS)) return;
      const t = tr(n.nodeValue);
      if (t !== n.nodeValue) n.nodeValue = t;
    } else if (n.nodeType === 1) {
      if (n.matches(EXCLUS)) return;
      for (const a of ATTRS) if (n.hasAttribute(a)) { const v = n.getAttribute(a), t = tr(v); if (t !== v) n.setAttribute(a, t); }
      const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, {
        acceptNode: (x) => (x.nodeType === 1 && x.matches(EXCLUS) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
      });
      let x;
      while ((x = w.nextNode())) {
        if (x.nodeType === 3) traduireNoeud(x);
        else for (const a of ATTRS) if (x.hasAttribute(a)) { const v = x.getAttribute(a), t = tr(v); if (t !== v) x.setAttribute(a, t); }
      }
    }
  }
  if (LANG !== "fr") {
    const demarrer = () => {
      traduireNoeud(document.body);
      new MutationObserver((ms) => {
        for (const m of ms) {
          if (m.type === "characterData") traduireNoeud(m.target);
          else if (m.type === "attributes") traduireNoeud(m.target.nodeType === 1 && !m.target.firstChild ? m.target : m.target);
          else m.addedNodes.forEach(traduireNoeud);
        }
      }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", demarrer); else demarrer();
  }

  // Contenu des cours : remplace les champs traduits (même structure que les fichiers français, par position)
  function fusion(fr, t) {
    if (t == null) return fr;
    if (Array.isArray(fr) && Array.isArray(t)) return fr.map((x, i) => fusion(x, t[i]));
    if (fr && typeof fr === "object" && t && typeof t === "object" && !Array.isArray(t)) {
      const o = { ...fr };
      for (const k of Object.keys(t)) o[k] = k in fr ? fusion(fr[k], t[k]) : t[k];
      return o;
    }
    return t;
  }
  window.traduireCours = () => {
    const C = window.TUPLY_I18N.cours;
    if (!C) return;
    if (C.modules && window.TUPLY_MODULES) C.modules.forEach((m, i) => { if (m && TUPLY_MODULES[i]) TUPLY_MODULES[i] = fusion(TUPLY_MODULES[i], m); });
    if (C.avances && window.TUPLY_AVANCES) window.TUPLY_AVANCES.modules = window.TUPLY_AVANCES.modules.map((m, i) => fusion(m, C.avances[i]));
  };
})();
