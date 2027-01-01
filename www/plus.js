/*
  Tuply Plus : les fonctions réservées aux abonnés.
  - Personnaliser : thèmes de couleur et tenues pour Tupi (aperçu gratuit, application avec Plus).
  - Réparer ma série : une fois par mois, rattrape les jours manqués d'une série perdue.
  - Certificats : un certificat de réussite pour chaque module terminé, à imprimer ou garder.
  - Carnet de programmes : plusieurs programmes enregistrés dans le terrain de jeu.

  Chargé après app.js et compte.js : il complète les écrans existants en enveloppant leurs fonctions
  (vueProfil, vueSerie, vueModule…), sans modifier le code de base.
*/
(() => {
  const estPlus = () => !!st.plusDemo;
  const TAG = '<span class="tag-plus">Plus</span>';
  const RETOUR = `<div class="bar-top"><button class="icon" data-back aria-label="Retour"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button></div>`;

  // Nouveaux écrans, ajoutés à la navigation de app.js
  function ecran(id, html) {
    const s = document.createElement("section");
    s.className = "screen"; s.id = "v-" + id; s.hidden = true; s.innerHTML = html;
    $("#v-plus").after(s);
    VUES.push(id);
    return s;
  }
  ecran("perso", `${RETOUR}<h1 class="title">Personnaliser</h1>
    <div class="card perso-apercu" id="pz-apercu"></div>
    <div class="msg info" id="pz-msg" hidden></div>
    <h2 class="h2">Couleurs de l'appli</h2>
    <div class="themes" id="pz-themes" role="radiogroup" aria-label="Couleurs de l'appli"></div>
    <h2 class="h2">Tenue de Tupi</h2>
    <div class="tenues" id="pz-tenues" role="radiogroup" aria-label="Tenue de Tupi"></div>`);
  ecran("certif", `${RETOUR}<div class="certif" id="ct-doc"></div>
    <label class="field"><span>Nom sur le certificat</span><input id="ct-nom" maxlength="40" autocomplete="name"></label>
    <button class="btn" id="ct-imprimer">Imprimer ou enregistrer en PDF</button>
    <p class="mu small centre" id="ct-astuce" hidden>Fais une capture d'écran pour garder ton certificat.</p>`);
  const VUES_PLUS = { perso: () => vuePerso(), certif: (r) => vueCertif(r.m) };
  const render0 = render;
  render = (r) => { appliquerPerso(); return r && VUES_PLUS[r.v] ? VUES_PLUS[r.v](r) : render0(r); };

  /* ---------- Thèmes et tenues ---------- */
  const THEMES = [
    { id: "violet", nom: "Violet", vi: "#5B4BFF", soft: "#E4E1FF", bg: "#F4F3FF", ln: "#E1DFF7" },
    { id: "ocean", nom: "Océan", vi: "#0B7FC1", soft: "#D5ECF8", bg: "#F0F7FC", ln: "#D8E8F2" },
    { id: "foret", nom: "Forêt", vi: "#1E8A4E", soft: "#D6EFDF", bg: "#F1F8F3", ln: "#DAEADF" },
    { id: "corail", nom: "Corail", vi: "#E0503A", soft: "#FADDD7", bg: "#FFF5F2", ln: "#F3DFDA" },
    { id: "framboise", nom: "Framboise", vi: "#C12F6E", soft: "#F6DAE6", bg: "#FCF3F7", ln: "#EFDBE4" },
    { id: "nuit", nom: "Nuit", vi: "#3D4BC2", soft: "#DCDFF6", bg: "#E9EBF5", ln: "#D3D7EA" },
  ];
  const TENUES = [
    { id: "", nom: "Aucune" }, { id: "casquette", nom: "Casquette" }, { id: "lunettes", nom: "Lunettes de soleil" },
    { id: "casque", nom: "Casque audio" }, { id: "noeud", nom: "Nœud papillon" }, { id: "couronne", nom: "Couronne" },
    { id: "bonnet", nom: "Bonnet d'hiver" },
  ];
  const themeDe = (id) => THEMES.find((t) => t.id === id) || THEMES[0];
  function appliquerTheme(id) {
    const t = themeDe(id), r = document.documentElement.style;
    r.setProperty("--vi", t.vi); r.setProperty("--vi-soft", t.soft); r.setProperty("--bg", t.bg); r.setProperty("--ln", t.ln);
    const m = document.querySelector('meta[name="theme-color"]');
    if (m) m.content = t.vi;
  }
  // Le thème et la tenue choisis ne s'appliquent qu'avec Plus actif
  function appliquerPerso() {
    appliquerTheme(estPlus() ? st.theme : "violet");
    window.TUPI_TENUE = estPlus() ? st.tenue || "" : "";
  }

  let pzTheme = null, pzTenue = null; // aperçu en cours sur l'écran Personnaliser
  function vuePerso() {
    montrer("perso");
    pzTheme = st.theme || "violet"; pzTenue = estPlus() ? st.tenue || "" : "";
    $("#pz-msg").hidden = true;
    dessinerPerso();
  }
  function dessinerPerso() {
    const t = themeDe(pzTheme);
    $("#pz-apercu").style.background = t.bg;
    $("#pz-apercu").innerHTML = tupi("joie", "moyen", pzTenue) +
      `<div class="pz-maquette"><i style="background:${t.vi}"></i><i style="background:${t.soft}"></i><b style="background:${t.vi}">Continuer</b></div>`;
    $("#pz-themes").innerHTML = THEMES.map((x) => `<button class="theme" role="radio" aria-checked="${x.id === pzTheme}" data-theme="${x.id}">
      <i style="background:${x.vi}"></i><span>${x.nom}</span>${x.id !== "violet" && !estPlus() ? '<em class="cadenas" aria-hidden="true">🔒</em>' : ""}</button>`).join("");
    $("#pz-tenues").innerHTML = TENUES.map((x) => `<button class="tenue" role="radio" aria-checked="${x.id === pzTenue}" data-tenue="${x.id}">
      ${tupi("content", "", x.id)}<span>${x.nom}</span>${x.id && !estPlus() ? '<em class="cadenas" aria-hidden="true">🔒</em>' : ""}</button>`).join("");
  }
  function choixPerso(type, id) {
    son("tap");
    if (type === "theme") pzTheme = id; else pzTenue = id;
    const gratuit = type === "theme" ? id === "violet" : !id;
    if (estPlus() || gratuit) {
      if (type === "theme") st.theme = id; else st.tenue = id;
      save(); appliquerPerso();
      $("#pz-msg").hidden = true;
    } else {
      const m = $("#pz-msg");
      m.className = "msg info";
      m.innerHTML = `Aperçu seulement : ce style sera disponible avec Tuply Plus.<span class="sub"><button class="link plain" data-go="plus">Découvrir Tuply Plus</button></span>`;
      m.hidden = false;
    }
    dessinerPerso();
  }

  /* ---------- Réparer ma série ---------- */
  const JOUR_MS = 864e5;
  const ajouter = (j, n) => { const d = new Date(j + "T12:00:00"); d.setDate(d.getDate() + n); return jour(d); };
  // Cherche la dernière série perdue : jours manqués (1 à 7) juste avant la série en cours (ou avant aujourd'hui).
  function serieReparable() {
    const s = joursSerie(), auj = jour();
    let fin = s.has(auj) ? auj : ajouter(auj, -1);
    while (s.has(fin)) fin = ajouter(fin, -1); // fin = dernier jour manqué
    const passes = [...s].filter((j) => j < fin).sort();
    if (!passes.length) return null;
    const avant = passes[passes.length - 1];
    const manques = [];
    for (let j = ajouter(avant, 1); j <= fin; j = ajouter(j, 1)) manques.push(j);
    if (manques.length < 1 || manques.length > 7) return null;
    let ancienne = 0;
    for (let j = avant; s.has(j); j = ajouter(j, -1)) if (st.jours.includes(j)) ancienne++;
    if (ancienne < 3) return null;
    return { manques, ancienne };
  }
  const reparationDispo = () => !st.reparee || (new Date(jour()) - new Date(st.reparee)) / JOUR_MS >= 30;
  function carteReparation() {
    const r = serieReparable();
    if (!r) return "";
    const n = pluriel(r.ancienne, "jour");
    if (!estPlus()) return `<div class="card stack repar"><b>Ta série de ${n} est perdue</b>
      <span class="mu small">Avec Tuply Plus, tu peux la réparer une fois par mois.</span>
      <button class="btn alt" data-go="plus">Réparer avec Tuply Plus</button></div>`;
    if (!reparationDispo()) return `<div class="card stack repar"><b>Ta série de ${n} est perdue</b>
      <span class="mu small">Tu as déjà réparé une série ce mois-ci. Prochaine réparation possible le ${ajouter(st.reparee, 30).split("-").reverse().join("/")}.</span></div>`;
    return `<div class="card stack repar"><b>Répare ta série de ${n} ${TAG}</b>
      <span class="mu small">Les jours manqués (${r.manques.length}) seront comptés comme gelés. Une réparation par mois.</span>
      <button class="btn" data-repar>Réparer ma série</button></div>`;
  }
  function reparer() {
    const r = serieReparable();
    if (!r || !estPlus() || !reparationDispo()) return;
    st.geles = [...new Set([...st.geles, ...r.manques])].sort().slice(-100);
    st.reparee = jour();
    save(); son("badge"); confettis();
    render(history.state);
  }

  /* ---------- Certificats ---------- */
  function vueCertif(mi) {
    const m = P.modules[mi];
    if (!m || !modGagne(m)) return go({ v: "home" }, true);
    if (!estPlus()) return go({ v: "plus" }, true);
    montrer("certif");
    if (st.nomCertif == null) st.nomCertif = (typeof Compte !== "undefined" && Compte.pseudo) || "";
    $("#ct-nom").value = st.nomCertif;
    $("#ct-astuce").hidden = !natif;
    $("#ct-imprimer").hidden = natif;
    dessinerCertif(mi);
    $("#ct-nom").oninput = (e) => { st.nomCertif = e.target.value; save(); dessinerCertif(mi); };
  }
  function dessinerCertif(mi) {
    const m = P.modules[mi], d = new Date();
    const date = d.toLocaleDateString(document.documentElement.lang || "fr", { day: "numeric", month: "long", year: "numeric" });
    $("#ct-doc").innerHTML = `<div class="ct-tete">${tupi("joie", "moyen")}<span class="tag-plus grand">Tuply</span></div>
      <p class="ct-k">Certificat de réussite</p>
      <p class="mu">décerné à</p>
      <p class="ct-nom" data-notr>${esc(st.nomCertif || "…")}</p>
      <p class="mu">pour avoir terminé</p>
      <p class="ct-mod"><span>${esc(nomModule(mi))}</span><b data-notr>${esc(m.titre)}</b></p>
      <p class="mu small">${pluriel(m.lecons.length, "leçon")} · ${pluriel(m.lecons.reduce((a, l) => a + l.exercices.length, 0), "exercice")}</p>
      <p class="ct-date" data-notr>${esc(date)}</p>`;
  }
  $("#ct-imprimer").onclick = () => window.print();

  /* ---------- Carnet de programmes (terrain de jeu) ---------- */
  const MAX_PROGS = 20;
  function carnet() {
    if (!Array.isArray(st.programmes) || !st.programmes.length) {
      st.programmes = [{ nom: "Mon programme", code: st.bac ?? null }];
      st.progI = 0;
    }
    if (!(st.progI >= 0 && st.progI < st.programmes.length)) st.progI = 0;
    return st.programmes;
  }
  const barre = document.createElement("div");
  barre.className = "carnet"; barre.id = "carnet"; barre.hidden = true;
  $("#e-k").after(barre);
  function dessinerCarnet(msg) {
    const progs = carnet();
    barre.innerHTML = `<div class="carnet-l"><select id="cn-liste" aria-label="Mes programmes">${progs.map((p, i) =>
      `<option value="${i}" ${i === st.progI ? "selected" : ""}>${esc(p.nom)}</option>`).join("")}</select>
      <button class="icon rond" id="cn-nouveau" aria-label="Nouveau programme">+</button></div>
      <div class="carnet-l"><input id="cn-nom" maxlength="30" value="${esc(progs[st.progI].nom)}" aria-label="Nom du programme">
      <button class="link plain" id="cn-suppr" ${progs.length < 2 ? "hidden" : ""}>Supprimer</button></div>
      ${msg || ""}`;
  }
  function ouvrirProg(i) {
    const progs = carnet();
    progs[st.progI].code = src.value;
    st.progI = i;
    if (progs[i].code == null) progs[i].code = "";
    st.bac = progs[i].code;
    src.value = st.bac;
    majEditeur(); save(); dessinerCarnet();
  }
  barre.addEventListener("change", (e) => {
    if (e.target.id === "cn-liste") ouvrirProg(+e.target.value);
  });
  barre.addEventListener("input", (e) => {
    if (e.target.id !== "cn-nom") return;
    carnet()[st.progI].nom = e.target.value.trim() || "Sans nom";
    $("#cn-liste").options[st.progI].textContent = carnet()[st.progI].nom;
    save();
  });
  barre.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const progs = carnet();
    if (b.id === "cn-nouveau") {
      if (!estPlus()) return dessinerCarnet(`<div class="msg info">Enregistre jusqu'à ${MAX_PROGS} programmes avec Tuply Plus.<span class="sub"><button class="link plain" data-go="plus">Découvrir Tuply Plus</button></span></div>`);
      if (progs.length >= MAX_PROGS) return dessinerCarnet(`<div class="msg info">Tu as atteint ${MAX_PROGS} programmes. Supprimes-en un pour en créer un nouveau.</div>`);
      progs[st.progI].code = src.value;
      progs.push({ nom: `Programme ${progs.length + 1}`, code: "# Ton nouveau programme\nprint(\"Bonjour !\")\n" });
      son("tap");
      ouvrirProg(progs.length - 1);
      $("#cn-nom").select();
    } else if (b.id === "cn-suppr") {
      if (!b.dataset.confirm) { b.dataset.confirm = "1"; b.textContent = "Appuie encore pour supprimer"; return; }
      progs.splice(st.progI, 1);
      st.progI = Math.max(0, st.progI - 1);
      st.bac = progs[st.progI].code; src.value = st.bac;
      majEditeur(); save(); dessinerCarnet();
    }
  });
  // Le carnet n'apparaît que dans le terrain de jeu
  const afficherExercice0 = afficherExercice;
  afficherExercice = (ex, ctx) => {
    afficherExercice0(ex, ctx);
    barre.hidden = !ctx.libre;
    if (ctx.libre) dessinerCarnet();
  };
  const vueBac0 = vueBac;
  vueBac = () => {
    const progs = carnet();
    if (progs[st.progI].code != null) st.bac = progs[st.progI].code;
    vueBac0();
    if (progs[st.progI].code == null) progs[st.progI].code = src.value; // programme d'exemple au premier lancement
  };
  // Le code tapé est gardé dans le programme ouvert
  src.addEventListener("input", () => { if (X && X.ctx.libre && st.programmes) carnet()[st.progI].code = src.value; });

  /* ---------- Écrans existants complétés ---------- */
  const vueProfil0 = vueProfil;
  vueProfil = () => {
    vueProfil0();
    $("#plus-banner").innerHTML = estPlus()
      ? `<b>Tuply Plus actif</b><span>Thèmes, tenues de Tupi, certificats, réparation de série et plus encore.</span>`
      : `<b>Passe à Tuply Plus</b><span>Thèmes, tenues pour Tupi, certificats, modules avancés, défis à volonté…</span>`;
    if (!$("#p-perso")) $("#plus-banner").insertAdjacentHTML("afterend",
      `<button class="row" id="p-perso" data-go="perso"><span class="dot perso-dot">🎨</span><span><b>Personnaliser ${TAG}</b><span class="s">Couleurs de l'appli et tenue de Tupi</span></span></button>`);
  };
  const vueParams0 = vueParams;
  vueParams = () => {
    vueParams0();
    if (!$("#prm-perso")) $("#prm-plus").closest(".row").insertAdjacentHTML("afterend",
      `<button class="row plat" id="prm-perso" data-go="perso"><span><b>Personnaliser</b><span class="s">Couleurs de l'appli et tenue de Tupi</span></span><span class="chev">›</span></button>`);
  };
  const vueSerie0 = vueSerie;
  vueSerie = () => {
    vueSerie0();
    $("#s-repar")?.remove();
    const c = carteReparation();
    if (c) { $("#s-tupi").insertAdjacentHTML("afterend", `<div id="s-repar">${c}</div>`); }
  };
  const vueAccueil0 = vueAccueil;
  vueAccueil = () => {
    vueAccueil0();
    $("#h-repar")?.remove();
    const c = carteReparation();
    if (c) { $("#streak-alert").insertAdjacentHTML("afterend", `<div id="h-repar">${c}</div>`); }
  };
  const vueModule0 = vueModule;
  vueModule = (mi) => {
    vueModule0(mi);
    const m = P.modules[mi];
    $("#mod-certif")?.remove();
    if (m && modGagne(m)) $("#lessons").insertAdjacentHTML("afterend", estPlus()
      ? `<button class="btn" id="mod-certif" data-certif="${mi}">Voir mon certificat</button>`
      : `<button class="row plus-row" id="mod-certif" data-go="plus"><span class="dot plus">🏅</span><span><b>Ton certificat de réussite ${TAG}</b><span class="s">Un certificat pour ce module, à imprimer ou à partager</span></span></button>`);
  };
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-theme],[data-tenue],[data-certif],[data-repar]");
    if (!t) return;
    if (t.dataset.repar != null) reparer();
    else if (t.dataset.certif != null) go({ v: "certif", m: +t.dataset.certif });
    else if (t.dataset.theme != null) choixPerso("theme", t.dataset.theme);
    else choixPerso("tenue", t.dataset.tenue);
  });

  // Écran Tuply Plus : Tupi essaie ses tenues
  let defile = null;
  const vuePlus0 = vuePlus;
  vuePlus = () => {
    vuePlus0();
    clearInterval(defile);
    let i = 0;
    const tour = TENUES.filter((x) => x.id);
    defile = setInterval(() => {
      if (vueActuelle !== "plus") return clearInterval(defile);
      i = (i + 1) % (tour.length + 1);
      $("#plus-tupi").innerHTML = tupi("wow", "moyen", i < tour.length ? tour[i].id : "");
    }, 1400);
  };
  // Le code d'accès active Plus : on applique aussitôt thème et tenue
  $("#plus-code-go").addEventListener("click", () => setTimeout(appliquerPerso, 1500));

  appliquerPerso();
  render(history.state);
})();
