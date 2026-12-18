/*
  Tuply : mode histoire, collection de stickers, mode nuit « Code au lit » et mini-jeux.
  Les textes du contenu (histoire, jeux) sont dans content/extras.js, généré par i18n/extras.py en 4 langues.
  Les textes de l'interface sont en français ici et traduits par i18n.js (i18n/ui.py).
*/
"use strict";

const EXTRAS = () => { const X = window.TUPLY_EXTRAS || {}; return X[window.TUPLY_I18N.LANG] || X.fr || { histoire: [], jeux: [] }; };

/* ================= Mode histoire ================= */
// Un chapitre par île : « avant » à la première ouverture de l'île, « apres » quand son boss est vaincu.
function histoire(mi, quand, fin) {
  const c = EXTRAS().histoire[mi], lignes = c && c[quand];
  if (!lignes || !lignes.length) return fin && fin();
  const o = document.createElement("div");
  o.className = "histoire";
  o.setAttribute("role", "dialog");
  let i = 0;
  const dessiner = () => {
    const [qui, texte] = lignes[i], dernier = i === lignes.length - 1;
    o.innerHTML = `<div class="histoire-in">
      <p class="histoire-k small">Chapitre ${mi + 1} · <span data-notr></span></p>
      <div class="histoire-scene ${qui}">
        <div class="histoire-perso">${qui === "tupi" ? window.tupi(dernier && quand === "apres" ? "joie" : "content", "") : '<span class="glitch">👾</span>'}</div>
        <div class="histoire-bulle"><b>${qui === "tupi" ? "Tupi" : "Glitch"}</b><span data-notr></span></div>
      </div>
      <div class="histoire-pts">${lignes.map((_, k) => `<i class="${k === i ? "on" : ""}"></i>`).join("")}</div>
      <button class="btn" id="histoire-go">${dernier ? (quand === "avant" ? "C'est parti !" : "Continuer") : "Suite"}</button>
      ${dernier ? "" : '<button class="link plain small" id="histoire-x">Passer</button>'}</div>`;
    o.querySelector(".histoire-k span").textContent = c.titre;
    o.querySelector(".histoire-bulle span").textContent = texte;
    o.querySelector("#histoire-go").onclick = () => { if (dernier) fermer(); else { i++; dessiner(); } };
    const x = o.querySelector("#histoire-x");
    if (x) x.onclick = fermer;
  };
  const fermer = () => { o.remove(); fin && fin(); };
  dessiner();
  document.body.appendChild(o);
}
function histoireAuto(mi, quand) {
  if (!EXTRAS().histoire[mi]) return;
  st.histoire = st.histoire || {};
  const k = mi + ":" + quand;
  if (st.histoire[k]) return;
  st.histoire[k] = 1;
  save();
  histoire(mi, quand);
}
window.histoireAuto = histoireAuto;
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-histoire]");
  if (!b) return;
  const mi = +b.dataset.histoire;
  histoire(mi, "avant", () => { if ((st.boss || {})[mi]) histoire(mi, "apres"); });
});

/* ================= Stickers ================= */
// Un sticker par leçon de base terminée (brillant si tous ses exercices sont réussis sans aide),
// et un sticker rare par boss vaincu.
const STICKERS_EMOJI = Array.from("🐍🌟🍕🦊🎈🍩🚀🐙🌈🎸🦄🍉🐢⚡🎲🧩🐼🍦🛸🐳🎯🌵🦖🍪🎨🐝🌻🏄🧁🦉🍒🎮🐧🌙🔥🍋🦋🐸🍔🌍🦜🥨🎻🐻🍭🛹🐞🌮🧸🦀🍓🎺🐨🍿🎁🐬🍀🦩🎠🐿🍄");
const STICKERS_BOSS = Array.from("🐷🪪🕶🎵🏅📦🧾🗂🎓");
function listeStickers() {
  const L = [];
  let k = 0;
  BASES.forEach((m, mi) => {
    m.lecons.forEach((l) => {
      const n = k++;
      const fini = fait(l) && !st.sautes.includes(l.id);
      const brillant = fini && l.exercices.length > 0 && l.exercices.every((_, i) => st.exos[l.id + "#" + i] === "p");
      L.push({ id: "l-" + l.id, emoji: STICKERS_EMOJI[n % STICKERS_EMOJI.length], nom: l.titre, ok: fini, brillant, ile: mi });
    });
    if (aBoss(mi)) L.push({ id: "b-" + mi, emoji: STICKERS_BOSS[mi] || "🏆", nom: BOSS()[mi].nom, ok: !!(st.boss || {})[mi], rare: true, ile: mi });
  });
  return L;
}
// Nouveaux stickers depuis la dernière fois (et brillants nouvellement obtenus)
function nouveauxStickers() {
  st.stickersVus = st.stickersVus || [];
  const neufs = [];
  for (const s of listeStickers()) {
    const cle = s.brillant ? s.id + "*" : s.id;
    if (s.ok && !st.stickersVus.includes(cle)) { neufs.push(s); st.stickersVus.push(s.id); if (s.brillant) st.stickersVus.push(s.id + "*"); }
  }
  if (neufs.length) save();
  return neufs;
}
window.nouveauxStickers = nouveauxStickers;
window.carteSticker = (s) => `<div class="annonce sticker-annonce"><span class="sticker ${s.rare ? "rare" : s.brillant ? "brillant" : ""}">${s.emoji}</span>
  <div><b>${s.rare ? "Sticker rare !" : s.brillant ? "Sticker brillant !" : "Nouveau sticker !"}</b><br><span class="small" data-notr>${esc(s.nom)}</span></div></div>`;
function vueAlbum() {
  montrer("album");
  nouveauxStickers();
  const L = listeStickers(), n = L.filter((s) => s.ok).length;
  $("#album-n").textContent = `${n} sur ${L.length} stickers`;
  $("#album-grille").innerHTML = BASES.map((m, mi) => `<h2 class="h2 album-ile">Île ${mi + 1} · <span data-notr>${esc(m.titre)}</span></h2>
    <div class="album-grille">${L.filter((s) => s.ile === mi).map((s) => s.ok
      ? `<div class="album-case ${s.rare ? "rare" : s.brillant ? "brillant" : ""}" title="${esc(s.nom)}"><span class="sticker">${s.emoji}</span><span class="small" data-notr>${esc(s.nom)}</span></div>`
      : `<div class="album-case vide ${s.rare ? "rare" : ""}"><span class="sticker">?</span><span class="small">${s.rare ? "Boss de l'île" : "À gagner"}</span></div>`).join("")}</div>`).join("");
}

/* ================= Mode nuit « Code au lit » ================= */
// 3 petites révisions avant de dormir, écran tamisé. Compte pour la série. XP une fois par jour.
const NUIT_N = 3;
function exosNuit() {
  const cles = Object.keys(st.exos).filter((c) => exoParCle(c));
  const faciles = cles.filter((c) => ["qcm", "trous", "ordre"].includes(exoParCle(c).ex.type));
  const tas = (faciles.length >= NUIT_N ? faciles : cles).slice();
  for (let i = tas.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [tas[i], tas[j]] = [tas[j], tas[i]]; }
  return tas.slice(0, NUIT_N);
}
function dessinerNuit() {
  const box = $("#nuit-box");
  if (!box) return;
  const S = st.nuit, fait_ = S && S.date === jour() && S.fini, assez = Object.keys(st.exos).length >= NUIT_N;
  const soir = new Date().getHours() >= 19 || new Date().getHours() < 3;
  box.innerHTML = `<div class="card nuit-carte ${soir ? "soir" : ""}">
    <div class="nuit-tete"><span class="nuit-lune">🌙</span><span><b>Code au lit</b>
      <span class="s small">${fait_ ? "Fait ce soir. Bonne nuit !" : "2 minutes de révision avant de dormir, écran tamisé. Ça compte pour ta série."}</span></span></div>
    ${assez ? `<button class="btn ${fait_ ? "alt" : ""}" id="nuit-go">${fait_ ? "Refaire" : "Commencer"}</button>`
      : '<p class="small mu">Réussis d\'abord quelques exercices pour débloquer la révision du soir.</p>'}</div>`;
  const b = $("#nuit-go");
  if (b) b.onclick = () => {
    const dejaFait = !!(st.nuit && st.nuit.date === jour() && st.nuit.fini);
    st.nuit = { date: jour(), refs: exosNuit(), etat: [], gain: 0, xp: !dejaFait, fini: dejaFait };
    save();
    go({ v: "nuit", i: 0 });
  };
}
window.dessinerNuit = dessinerNuit;
function vueNuit(i) {
  const S = st.nuit;
  if (!S || S.date !== jour() || !S.refs[i]) return go({ v: "defis" }, true);
  if (S.etat[i]) return go({ v: "defis" }, true);
  const e = exoParCle(S.refs[i]);
  if (!e) { S.etat[i] = 1; save(); return go({ v: "defis" }, true); }
  afficherExercice(e.ex, {
    kicker: `Code au lit · ${i + 1} sur ${S.refs.length}`,
    etape: [i, S.refs.length],
    reussi(propre) {
      if (S.xp) S.gain += gagner(XP.revision);
      S.etat[i] = propre ? 1 : 2;
      save();
    },
    suite() {
      const n = S.refs.findIndex((_, k) => !S.etat[k]);
      if (n >= 0) return go({ v: "nuit", i: n }, true);
      marquerJour();
      S.fini = true;
      save();
      const badges = verifierBadges();
      go({ v: "done", nuit: true, gain: S.gain, propres: S.etat.filter((x) => x === 1).length, n: S.refs.length, badges }, true);
    },
  });
}

/* ================= Mini-jeux en Python ================= */
// Le joueur code le cœur du jeu ; à chaque coup, le jeu lance son programme avec les valeurs du moment
// et compare ce qu'il affiche à la bonne réponse. Chaque jeu se débloque après une leçon : il n'utilise
// que des notions déjà vues.
const leconParId = (id) => { for (const m of P.modules) for (const l of m.lecons) if (l.id === id) return l; return null; };
const jeuOuvert = (j) => { const l = leconParId(j.apres); return !l || fait(l); };
function vueJeux() {
  montrer("jeux");
  const J = EXTRAS().jeux;
  const ouverts = J.filter(jeuOuvert).length;
  $("#jeux-n").textContent = ouverts ? `${ouverts} sur ${J.length} jeux à ton niveau` : "Termine tes premières leçons pour débloquer un jeu.";
  $("#jeux-liste").innerHTML = J.map((j) => {
    const ok = jeuOuvert(j), l = leconParId(j.apres), gagne = (st.jeuxOk || {})[j.id];
    return `<button class="row ${ok ? "" : "locked"}" ${ok ? `data-jeu="${j.id}"` : 'aria-disabled="true"'}>
      <span class="dot ${ok ? (gagne ? "done" : "") : "lock"}">${ok ? j.emoji : ICON_LOCK}</span>
      <span><b data-notr>${esc(j.nom)}</b><span class="s">${ok ? `<span data-notr>${esc(j.desc)}</span>` : `Après la leçon « <span data-notr>${esc(l ? l.titre : "")}</span> »`}</span></span></button>`;
  }).join("");
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-jeu]");
  if (b) go({ v: "jeu", id: b.dataset.jeu });
});

let JEU = null; // partie en cours
const litPy = (v) => (Array.isArray(v) ? "[" + v.map(litPy).join(", ") + "]" : typeof v === "string" ? JSON.stringify(v) : String(v));
const alea = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

function vueJeu(id) {
  const j = EXTRAS().jeux.find((x) => x.id === id);
  if (!j || !jeuOuvert(j)) return go({ v: "jeux" }, true);
  montrer("jeu");
  st.jeuxCode = st.jeuxCode || {};
  $("#jeu-t").textContent = j.emoji + " " + j.nom;
  $("#jeu-consigne").textContent = j.consigne;
  $("#jeu-vars").textContent = j.vars.join(", ");
  const code = $("#jeu-code");
  code.value = st.jeuxCode[j.id + ":" + window.TUPLY_I18N.LANG] ?? j.depart;
  code.oninput = () => { st.jeuxCode[j.id + ":" + window.TUPLY_I18N.LANG] = code.value; clearTimeout(vueJeu.t); vueJeu.t = setTimeout(save, 600); };
  $("#jeu-reset").onclick = () => { code.value = j.depart; code.oninput(); };
  $("#jeu-sortie").textContent = "";
  verdict("", "");
  JEU = { j, etat: {} };
  MOTEURS[j.type].debut();
}
function verdict(txt, type) {
  const v = $("#jeu-verdict");
  v.hidden = !txt;
  v.className = "jeu-verdict small " + (type || "");
  v.textContent = txt;
}
// Lance le programme du joueur avec les valeurs du coup ; renvoie ce qu'il affiche (ou null si erreur)
const lancer = (valeurs) => Python.run(JEU.j.vars.map((n, i) => `${n} = ${litPy(valeurs[i])}\n`).join("") + $("#jeu-code").value);
async function jouer(valeurs) {
  const r = await lancer(valeurs);
  const out = (r.out || "").trim();
  $("#jeu-sortie").textContent = out || " ";
  if (r.timeout) { verdict("Ton programme met trop de temps (boucle infinie ?).", "ko"); return null; }
  if (r.err) { verdict(`${r.err.type} : ${r.err.msg}`, "ko"); return null; }
  return out;
}
// Les XP du jeu ne se gagnent qu'une fois, et seulement si le programme répond juste dans tous les cas
async function marcheToujours() {
  for (const [vals, att] of MOTEURS[JEU.j.type].cas()) {
    const r = await lancer(vals);
    if (r.err || r.timeout || (r.out || "").trim() !== String(att)) return false;
  }
  return true;
}
function juger(out, attendu, okMsg) {
  if (out === null) return false;
  const bon = out === String(attendu);
  if (bon) {
    verdict(okMsg || "Ton programme a bien répondu !", "ok");
    st.jeuxOk = st.jeuxOk || {};
    const id = JEU.j.id;
    if (!st.jeuxOk[id]) marcheToujours().then((ok) => {
      if (!ok || st.jeuxOk[id] || !JEU || JEU.j.id !== id) return;
      st.jeuxOk[id] = 1; gagner(10); save(); verdict("Ton programme marche dans tous les cas ! +10 XP", "ok"); son("badge");
    });
  } else {
    const att = String(attendu).replace(/\n/g, " ");
    verdict(out ? `Ton programme a affiché « ${out.replace(/\n/g, " ")} », mais il fallait « ${att} ». Corrige ton code !` : `Ton programme n'a rien affiché, mais il fallait « ${att} ». Corrige ton code !`, "ko");
  }
  return bon;
}
const zone = (html) => { $("#jeu-zone").innerHTML = html; };

const MOTEURS = {
  score: {
    cas: () => [[[0, 0], 0], [[3, 2], 12], [[1, 4], 14]],
    debut() {
      JEU.etat = { a: 0, b: 0 };
      zone(`<div class="jeu-score"><span id="js-a">0</span> × 2 pts · <span id="js-b">0</span> × 3 pts</div>
        <div class="jeu-boutons"><button class="btn" data-js="a">🏀 +2</button><button class="btn" data-js="b">🏀 +3</button><button class="btn alt" data-js="0">Nouveau match</button></div>`);
      $("#jeu-zone").onclick = async (e) => {
        const b = e.target.closest("[data-js]");
        if (!b) return;
        const E = JEU.etat;
        if (b.dataset.js === "0") { E.a = E.b = 0; } else E[b.dataset.js]++;
        $("#js-a").textContent = E.a; $("#js-b").textContent = E.b;
        juger(await jouer([E.a, E.b]), E.a * 2 + E.b * 3, `Score : ${E.a * 2 + E.b * 3}. Ton marqueur affiche le bon score !`);
      };
    },
  },
  devine: {
    cas: () => { const m = JEU.j.mots; return [[[20, 5], m[0]], [[20, 33], m[1]], [[20, 20], m[2]]]; },
    debut() {
      JEU.etat = { secret: alea(1, 50), n: 0, fini: false };
      zone(`<div class="jeu-boutons"><input type="number" min="1" max="50" id="jd-n" class="jeu-nombre" inputmode="numeric" placeholder="1-50">
        <button class="btn" id="jd-go">Essayer</button></div><p class="small mu" id="jd-info">Nombre secret entre 1 et 50</p>`);
      const go_ = async () => {
        const E = JEU.etat, essai = parseInt($("#jd-n").value, 10);
        if (E.fini) return MOTEURS.devine.debut();
        if (!(essai >= 1 && essai <= 50)) return;
        E.n++;
        const m = JEU.j.mots, att = essai < E.secret ? m[0] : essai > E.secret ? m[1] : m[2];
        const bon = juger(await jouer([E.secret, essai]), att);
        $("#jd-info").textContent = `Essai ${E.n}`;
        if (essai === E.secret && bon) { E.fini = true; $("#jd-go").textContent = "Rejouer"; $("#jd-info").textContent = `Trouvé en ${E.n} essais !`; confettis(); }
        $("#jd-n").select();
      };
      $("#jd-go").onclick = go_;
      $("#jd-n").onkeydown = (e) => { if (e.key === "Enter") go_(); };
    },
  },
  pfc: {
    cas: () => { const c = JEU.j.coups, m = JEU.j.mots, L = [];
      for (let a = 0; a < 3; a++) for (let o = 0; o < 3; o++) L.push([[c[a], c[o]], m[a === o ? 2 : (a - o + 3) % 3 === 1 ? 0 : 1]]);
      return L; },
    debut() {
      JEU.etat = { moi: 0, ordi: 0 };
      const c = JEU.j.coups, ic = ["✊", "✋", "✌️"];
      zone(`<div class="jeu-score">Toi <b id="jp-moi">0</b> · <b id="jp-ordi">0</b> Téléphone</div>
        <div class="jeu-boutons">${c.map((x, i) => `<button class="btn alt" data-jp="${i}">${ic[i]} <span data-notr>${esc(x)}</span></button>`).join("")}</div>
        <p class="jeu-duel" id="jp-duel"></p>`);
      $("#jeu-zone").onclick = async (e) => {
        const b = e.target.closest("[data-jp]");
        if (!b) return;
        const a = +b.dataset.jp, o = alea(0, 2), m = JEU.j.mots;
        const res = a === o ? 2 : (a - o + 3) % 3 === 1 ? 0 : 1;
        $("#jp-duel").textContent = `${ic[a]}  vs  ${ic[o]}`;
        if (juger(await jouer([c[a], c[o]]), m[res], `${m[res]} ! Ton arbitre a raison.`)) {
          if (res === 0) JEU.etat.moi++; else if (res === 1) JEU.etat.ordi++;
          $("#jp-moi").textContent = JEU.etat.moi; $("#jp-ordi").textContent = JEU.etat.ordi;
        }
      };
    },
  },
  fusee: {
    cas: () => [2, 4].map((n) => [[n], [...Array(n)].map((_, i) => n - i).join("\n") + "\n" + JEU.j.mots[0]]),
    debut() {
      zone(`<div class="jeu-fusee"><span class="fusee" id="jf-f">🚀</span></div>
        <div class="jeu-boutons">${[3, 5, 10].map((n) => `<button class="btn alt" data-jf="${n}">n = ${n}</button>`).join("")}</div>`);
      $("#jeu-zone").onclick = async (e) => {
        const b = e.target.closest("[data-jf]");
        if (!b) return;
        const n = +b.dataset.jf, f = $("#jf-f");
        f.classList.remove("decolle");
        const att = [...Array(n)].map((_, i) => n - i).join("\n") + "\n" + JEU.j.mots[0];
        if (juger(await jouer([n]), att)) { void f.offsetWidth; f.classList.add("decolle"); }
      };
    },
  },
  pendu: {
    cas: () => [[["python", []], "______"], [["python", ["p", "o", "z"]], "p___o_"], [["liste", ["l", "i", "s", "t", "e"]], "liste"]],
    debut() {
      const L = JEU.j.liste;
      JEU.etat = { mot: L[alea(0, L.length - 1)], lettres: [], erreurs: 0, fini: false };
      zone(`<p class="jeu-mot" id="jm-mot" data-notr>?</p><p class="small mu" id="jm-info">Encore 7 erreurs possibles</p>
        <div class="jeu-clavier">${[..."abcdefghijklmnopqrstuvwxyz"].map((x) => `<button class="touche" data-jm="${x}">${x}</button>`).join("")}</div>`);
      $("#jeu-zone").onclick = async (e) => {
        const b = e.target.closest("[data-jm]");
        const E = JEU.etat;
        if (!b || b.disabled || E.fini) return;
        b.disabled = true;
        E.lettres.push(b.dataset.jm);
        if (!E.mot.includes(b.dataset.jm)) E.erreurs++;
        const att = [...E.mot].map((c) => (E.lettres.includes(c) ? c : "_")).join("");
        const out = await jouer([E.mot, E.lettres]);
        const bon = juger(out, att);
        $("#jm-mot").textContent = bon ? att : out || "?";
        if (!att.includes("_")) { E.fini = true; $("#jm-info").textContent = "Gagné ! Touche une lettre pour rejouer."; confettis(); }
        else if (E.erreurs >= 7) { E.fini = true; $("#jm-info").textContent = `Perdu ! Le mot était « ${E.mot} ».`; }
        else $("#jm-info").textContent = `Encore ${7 - E.erreurs} erreurs possibles`;
        if (E.fini) setTimeout(() => { $("#jeu-zone").onclick = () => MOTEURS.pendu.debut(); }, 50);
      };
    },
  },
};

window.EXTRAS_VUES = { nuit: (r) => vueNuit(r.i), jeux: vueJeux, jeu: (r) => vueJeu(r.id), album: vueAlbum };
