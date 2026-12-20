/*
  Tuply : annonces envoyées depuis le tableau de bord admin.

  Chaque appareil a un jeton tiré au hasard (gardé sur l'appareil). Régulièrement, l'appli demande
  à Supabase s'il y a de nouvelles annonces (fonction notifs_recevoir) :
  - appli ouverte : un bandeau en haut de l'écran, et une notification du système si l'appli
    est en arrière-plan (Android, ou onglet du navigateur caché si les notifications sont autorisées) ;
  - appli Android fermée : le service AnnoncesService.java reste connecté à Supabase Realtime et reçoit
    l'annonce tout de suite (désactivable) ; AnnoncesWorker.java vérifie aussi toutes les 15 minutes, en secours.
  Les mêmes canaux portent les notifications personnelles (genre ≠ « annonce ») : demande d'ami,
  ami qui accepte, dépassé en ligue ou par un ami, Tuply Plus offert. Elles sont créées par la base
  (supabase/schema.sql) pour le compte connecté.
  Réglages : Paramètres › Notifications (annonces de l'équipe, amis et ligue), enregistrés par appareil
  sur le serveur (notifs_preferences).
*/
"use strict";

const ANNONCES = { jeton: "tuply.jeton", dernier: "tuply.annonceDernier", file: [], timer: null, enCours: false };
const LIENS_ANNONCE = { home: 1, defis: 1, quetes: 1, ligue: 1, profil: 1, serie: 1, plus: 1, avis: 1, params: 1 };

function jetonAppareil() {
  let j = localStorage.getItem(ANNONCES.jeton);
  if (!j || !/^[0-9a-f-]{36}$/i.test(j)) {
    j = crypto.randomUUID ? crypto.randomUUID()
      : "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) => (c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16));
    localStorage.setItem(ANNONCES.jeton, j);
  }
  return j;
}
const annoncesActives = () => st.annonces !== false;
const socialesActives = () => st.notifsSociales !== false;
// L'appareil interroge le serveur si au moins un des deux réglages est allumé
const notifsActives = () => annoncesActives() || socialesActives();
window.socialesActives = socialesActives;

// Envoie les préférences de l'appareil au serveur (une fois, puis à chaque changement)
async function envoyerPreferences() {
  const cle = `${annoncesActives() ? 1 : 0}${socialesActives() ? 1 : 0}`;
  if (!sb || st.notifsPrefs === cle) return;
  try {
    const { error } = await sb.rpc("notifs_preferences", {
      p_jeton: jetonAppareil(), p_plateforme: natif ? "android" : "web", p_annonces: annoncesActives(), p_sociales: socialesActives(),
    });
    if (!error) { st.notifsPrefs = cle; save(); }
  } catch (e) { /* hors ligne : on réessaiera à la prochaine vérification */ }
}
const pluginNatif = () => natif && ((Cap.Plugins && Cap.Plugins.TuplyWidget) || (Cap.registerPlugin && (pluginNatif.p = pluginNatif.p || Cap.registerPlugin("TuplyWidget"))));
// Texte de l'annonce dans la langue de l'appli (le français sert par défaut)
function texteAnnonce(n) {
  const t = n.textes || {};
  const l = t[window.TUPLY_I18N.LANG];
  return l && l.titre ? l : t.fr || { titre: "Tuply", message: "" };
}

// Transmet les réglages à la tâche de fond Android
async function reglerNatif(dernier) {
  const W = pluginNatif();
  if (!W || !W.annonces) return;
  try {
    await W.annonces({ url: CFG.supabaseUrl, cle: CFG.supabaseAnonKey, jeton: jetonAppareil(), langue: window.TUPLY_I18N.LANG,
      dernier: String(dernier || 0), actif: notifsActives(), instant: st.annoncesInstant !== false });
  } catch (e) { /* ancienne version de l'appli sans la tâche de fond */ }
}

async function verifierAnnonces() {
  if (!sb || !notifsActives() || ANNONCES.enCours) return;
  ANNONCES.enCours = true;
  try {
    await envoyerPreferences();
    let depuis = +localStorage.getItem(ANNONCES.dernier) || 0;
    const W = pluginNatif();
    if (W && W.annoncesDernier) {
      try { depuis = Math.max(depuis, +(await W.annoncesDernier()).dernier || 0); } catch (e) {}
    }
    const { data, error } = await sb.rpc("notifs_recevoir", {
      p_jeton: jetonAppareil(), p_plateforme: natif ? "android" : "web", p_langue: window.TUPLY_I18N.LANG,
      p_depuis: depuis || null, p_compte: !!(Compte && Compte.user),
    });
    if (error || !data) return;
    for (const n of data.notifs || []) if (n.id > depuis) recevoirAnnonce(n);
    const dernier = Math.max(depuis, data.dernier || 0);
    localStorage.setItem(ANNONCES.dernier, dernier);
    reglerNatif(dernier);
  } catch (e) { /* hors ligne : on réessaiera */ }
  finally { ANNONCES.enCours = false; }
}

function recevoirAnnonce(n) {
  const t = texteAnnonce(n);
  // Demande d'ami ou ami accepté : la liste d'amis et la pastille du Profil se mettent à jour
  if ((n.genre === "ami_demande" || n.genre === "ami_accepte") && window.rafraichirAmis) window.rafraichirAmis();
  if (document.hidden) notifierSysteme(n, t);
  ANNONCES.file.push(n);
  if (ANNONCES.file.length === 1) montrerBandeau();
}

async function notifierSysteme(n, t) {
  try {
    if (Notifs) {
      await Notifs.schedule({ notifications: [{ id: 100000 + (n.id % 100000), title: t.titre, body: t.message || "", extra: { lien: n.lien || "" } }] });
    } else if ("Notification" in window && Notification.permission === "granted") {
      const notif = new Notification(t.titre, { body: t.message || "", icon: "icone-192.png", tag: "tuply-" + n.id });
      notif.onclick = () => { window.focus(); if (LIENS_ANNONCE[n.lien]) go({ v: n.lien }); notif.close(); };
    }
  } catch (e) { console.warn("Annonce :", e); }
}

// Bandeau en haut de l'écran, une annonce à la fois
function montrerBandeau() {
  const n = ANNONCES.file[0];
  let b = $("#annonce");
  if (!n) { if (b) b.hidden = true; return; }
  if (!b) {
    b = document.createElement("div");
    b.id = "annonce";
    b.className = "bandeau-annonce";
    b.setAttribute("role", "status");
    document.body.appendChild(b);
  }
  const t = texteAnnonce(n);
  b.innerHTML = `<div class="bandeau-in"><div class="bandeau-txt" data-notr><b>${esc(t.titre)}</b>${t.message ? `<span>${esc(t.message)}</span>` : ""}</div>
    <div class="bandeau-actions">${LIENS_ANNONCE[n.lien] ? `<button class="btn" id="annonce-voir">${window.tr("Voir")}</button>` : ""}
    <button class="icon" id="annonce-x" aria-label="${window.tr("Fermer")}">✕</button></div></div>`;
  b.hidden = false;
  anime(b, "ecran-entre");
  const suivante = () => { ANNONCES.file.shift(); montrerBandeau(); };
  $("#annonce-x").onclick = suivante;
  const voir = $("#annonce-voir");
  if (voir) voir.onclick = () => { suivante(); go({ v: n.lien }); };
}

// Tap sur une notification d'annonce (appli Android ouverte en arrière-plan)
if (Notifs && Notifs.addListener) {
  Notifs.addListener("localNotificationActionPerformed", (a) => {
    const lien = a && a.notification && a.notification.extra && a.notification.extra.lien;
    if (LIENS_ANNONCE[lien]) go({ v: lien });
  });
}

/* ---------- Réglage dans les Paramètres ---------- */
function majReglageAnnonces() {
  const c = $("#annonces-on");
  if (!c) return;
  c.checked = annoncesActives();
  const inst = $("#annonces-instant-l");
  const soc = $("#notifs-sociales-on");
  if (soc) soc.checked = socialesActives();
  if (inst) { inst.hidden = !natif || !notifsActives(); $("#annonces-instant").checked = st.annoncesInstant !== false; }
  const m = $("#annonces-msg");
  if (!natif && notifsActives() && "Notification" in window && Notification.permission === "default") {
    m.innerHTML = `${window.tr("Autorise les notifications du navigateur pour les recevoir aussi quand l'onglet est en arrière-plan.")} <button class="link plain" id="annonces-perm">${window.tr("Autoriser")}</button>`;
    m.hidden = false;
    $("#annonces-perm").onclick = async () => { try { await Notification.requestPermission(); } catch (e) {} majReglageAnnonces(); };
  } else m.hidden = true;
}
window.majReglageAnnonces = majReglageAnnonces;
async function changerReglageNotifs(on) {
  save();
  if (on && Notifs) { try { await Notifs.requestPermissions(); } catch (err) {} }
  if (on && !natif && "Notification" in window && Notification.permission === "default") {
    try { await Notification.requestPermission(); } catch (err) {}
  }
  reglerNatif(+localStorage.getItem(ANNONCES.dernier) || 0);
  majReglageAnnonces();
  await envoyerPreferences();
  if (typeof planifierRappel === "function") planifierRappel(); // fin de ligue du dimanche
  if (on) verifierAnnonces();
}
const caseAnnonces = $("#annonces-on");
if (caseAnnonces) caseAnnonces.addEventListener("change", (e) => { st.annonces = e.target.checked; changerReglageNotifs(st.annonces); });
const caseSociales = $("#notifs-sociales-on");
if (caseSociales) caseSociales.addEventListener("change", (e) => { st.notifsSociales = e.target.checked; changerReglageNotifs(st.notifsSociales); });

const caseInstant = $("#annonces-instant");
if (caseInstant) caseInstant.addEventListener("change", (e) => {
  st.annoncesInstant = e.target.checked;
  save();
  reglerNatif(+localStorage.getItem(ANNONCES.dernier) || 0);
});

/* ---------- Démarrage ---------- */
if (sb) {
  setTimeout(async () => {
    // Appli Android : on demande une fois l'autorisation d'afficher des notifications (Android 13 et plus)
    if (Notifs && notifsActives() && !st.annoncesDemande) {
      st.annoncesDemande = true;
      save();
      try { await Notifs.requestPermissions(); } catch (e) {}
    }
    verifierAnnonces();
  }, 2500);
  // Puis toutes les minutes tant que l'appli est ouverte, et dès qu'on y revient
  setInterval(verifierAnnonces, 60000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) verifierAnnonces(); });
  // Connexion ou déconnexion : l'appareil est relié (ou plus) au compte pour les annonces ciblées
  // et les demandes d'ami en attente s'affichent sur la pastille du Profil.
  sb.auth.onAuthStateChange((ev) => {
    if (ev === "SIGNED_IN" || ev === "SIGNED_OUT" || ev === "INITIAL_SESSION") {
      setTimeout(() => {
        verifierAnnonces();
        if (window.rafraichirAmis) window.rafraichirAmis();
        if (typeof planifierRappel === "function") planifierRappel();
      }, 1500);
    }
  });
}
