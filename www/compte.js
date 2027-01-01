/*
  Tuply : comptes et sauvegarde en ligne (Supabase)

  Le compte est facultatif. Sans compte, la progression reste sur le téléphone (mode invité).
  Avec un compte, la progression est fusionnée avec celle déjà enregistrée en ligne,
  puis envoyée à chaque changement (quelques secondes plus tard, pour grouper les envois).
  Données gardées en ligne : e-mail (par Supabase), pseudo, progression.
*/
"use strict";

const CFG = window.TUPLY_CONFIG || {};
const sb = CFG.supabaseUrl && CFG.supabaseAnonKey && window.supabase
  ? window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey, {
      // Sur le site, le lien « mot de passe oublié » revient avec un code dans l'adresse (flux PKCE)
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: !natif, flowType: "pkce" },
    })
  : null;
// Adresse de la version web : le lien « mot de passe oublié » y mène
const URL_WEB = CFG.siteWeb || "https://tuply.svgstudios.app/app/";

const Compte = { user: null, pseudo: "", derniere: null, erreur: null, timer: null, recuperation: false };
const DELAI_ENVOI_MS = 3000;
const PROPOSER_APRES = 3;      // leçons terminées avant de proposer un compte
const REPROPOSER_TOUTES = 5;   // si « Plus tard », on repropose 5 leçons plus loin

/* ---------- Fusion : rien de ce qui a été fait sur un appareil ne se perd ---------- */
function fusionner(a, b) {
  const u = (x, y) => [...new Set([...(x || []), ...(y || [])])];
  const vraiesFaites = (e) => (e.faites || []).filter((id) => !(e.sautes || []).includes(id));
  const vraies = u(vraiesFaites(a), vraiesFaites(b));
  const exos = { ...(b.exos || {}) };
  for (const [k, v] of Object.entries(a.exos || {})) if (!exos[k] || v === "p") exos[k] = v;
  return {
    niveau: a.niveau ?? b.niveau ?? null,
    faites: u(a.faites, b.faites),
    sautes: u(a.sautes, b.sautes).filter((id) => !vraies.includes(id)),
    xp: Math.max(a.xp || 0, b.xp || 0),
    jours: u(a.jours, b.jours).sort().slice(-400),
    exos,
    revis: { ...(b.revis || {}), ...(a.revis || {}) },
    revisOk: Math.max(a.revisOk || 0, b.revisOk || 0),
    defisOk: { ...(b.defisOk || {}), ...(a.defisOk || {}) },
    badges: u(a.badges, b.badges),
    xpJours: Object.fromEntries(Object.keys({ ...(a.xpJours || {}), ...(b.xpJours || {}) })
      .map((k) => [k, Math.max((a.xpJours || {})[k] || 0, (b.xpJours || {})[k] || 0)])),
    gels: Math.max(a.gels || 0, b.gels || 0), // appareil déjà lié au compte : voir fusionnerGels
    geles: u(a.geles, b.geles).sort().slice(-100),
    paliers: u(a.paliers, b.paliers),
    objectif: a.objectif || b.objectif || 20,
  };
}
// Gels d'un appareil déjà lié au compte : la sauvegarde en ligne fait foi, et on y applique seulement
// ce que l'appareil a gagné ou utilisé depuis son dernier envoi (gelsAttente). Prendre le plus grand
// des deux nombres rendait chaque gel utilisé, et la série ne s'arrêtait jamais.
function fusionnerGels(local, ligne, jours) {
  const att = local.gelsAttente || { plus: 0, jours: [] }, enLigne = ligne.gels || 0;
  // Un jour pratiqué ou déjà gelé sur un autre appareil ne coûte pas de gel
  let gel = att.jours.filter((j) => !jours.includes(j) && !(ligne.geles || []).includes(j));
  let dispo = enLigne + att.plus;
  let geles = [...new Set([...(local.geles || []), ...(ligne.geles || [])])];
  if (gel.length <= dispo) dispo -= gel.length;
  else { geles = geles.filter((j) => !gel.includes(j)); gel = []; } // gels déjà dépensés ailleurs : pas de sauvetage
  return {
    gels: Math.min(dispo, Math.max(GELS_MAX(), enLigne)),
    geles: geles.filter((j) => !jours.includes(j)).sort().slice(-100),
    gelsAttente: { plus: att.plus, jours: gel },
  };
}
// Ce qui part en ligne : tout sauf les réglages propres au téléphone
function etatPartage() {
  const { session, gelsAttente, rappel, compteProposeA, sons, bac, plusDemo, plusCode, plusJusqu, ligueAttente, compte, animations, annonces, annoncesDemande, annoncesInstant, pubs, viesPub, vv, vvCode, ...reste } = st;
  return reste;
}
const ecrireLocal = () => { try { localStorage.setItem(CLE, JSON.stringify(st)); } catch (e) {} };
// Modifs faites par l'admin (tableau de bord) : le serveur note une révision (adminRev) et, pour
// chaque champ changé, la révision où il l'a été (adminChamps). L'appareil reprend ces champs tels quels.
function appliquerAdmin(e) {
  const rev = (e && e.adminRev) || 0;
  if (rev <= (st.adminRev || 0)) return false;
  for (const [k, r] of Object.entries(e.adminChamps || {})) {
    if (r <= (st.adminRev || 0)) continue;
    if (k in e && e[k] !== null) st[k] = e[k];
    else st[k] = window.etatVide()[k];
  }
  st.adminRev = rev;
  ecrireLocal();
  return true;
}
const rafraichirVue = () => {
  const v = (history.state || {}).v;
  if (["home", "profil", "defis", "compte", "params", "serie"].includes(v)) render(history.state);
};

/* ---------- Synchronisation ---------- */
async function envoyer() {
  if (!sb || !Compte.user) return;
  // Pas encore synchronisé depuis l'ouverture (hors ligne au démarrage) : on fusionne d'abord,
  // pour ne pas écraser ce qui a été fait sur un autre appareil
  if (Compte.synchro !== Compte.user.id) return synchroniser();
  const attente = st.gelsAttente;
  const ligne = { user_id: Compte.user.id, etat: etatPartage(), maj: new Date().toISOString() };
  if (Compte.pseudo && !Compte.pseudoPris) ligne.pseudo = Compte.pseudo;
  let { data, error } = await sb.from("progression").upsert(ligne).select("etat").maybeSingle();
  // Pseudo déjà pris par un autre compte : on sauvegarde quand même la progression, sans le pseudo
  if (error && error.code === "23505" && ligne.pseudo) {
    Compte.pseudoPris = true;
    delete ligne.pseudo;
    ({ data, error } = await sb.from("progression").upsert(ligne).select("etat").maybeSingle());
  }
  if (!error) {
    const a = st.gelsAttente; // ce qui a changé pendant l'envoi reste en attente
    st.gelsAttente = { plus: Math.max(0, a.plus - attente.plus), jours: a.jours.filter((j) => !attente.jours.includes(j)) };
    ecrireLocal();
  }
  // Le serveur a gardé une modif de l'admin plus récente : on la reprend sur l'appareil
  if (!error && data && appliquerAdmin(data.etat)) { verifierBadges(); rafraichirVue(); }
  Compte.erreur = error ? erreurBase(error, "La dernière sauvegarde en ligne a échoué. Elle sera retentée au prochain changement.") : null;
  if (!error) Compte.derniere = new Date();
  majCarteCompte();
}
// Une seule synchronisation à la fois par compte
function synchroniser() {
  if (!sb || !Compte.user) return Promise.resolve();
  const id = Compte.user.id;
  if (Compte.enCours && Compte.enCours.id === id) return Compte.enCours.p;
  const c = { id };
  c.p = faireSynchro().finally(() => { if (Compte.enCours === c) Compte.enCours = null; });
  Compte.enCours = c;
  return c.p;
}
async function faireSynchro() {
  const { data, error } = await sb.from("progression").select("pseudo, etat").eq("user_id", Compte.user.id).maybeSingle();
  if (error) { Compte.erreur = erreurBase(error); return majCarteCompte(); }
  Compte.pseudo = (data && data.pseudo) || (Compte.user.user_metadata && Compte.user.user_metadata.pseudo) || "";
  if (st.compte && st.compte !== Compte.user.id) {
    // La progression de cet appareil appartient à un autre compte : on ne la mélange pas,
    // on repart de la sauvegarde de ce compte (sinon ses XP passeraient d'un compte à l'autre).
    const garder = { rappel: st.rappel, sons: st.sons, animations: st.animations, bac: st.bac, objectif: st.objectif };
    const neuf = Object.assign(window.etatVide(), garder);
    for (const k of Object.keys(st)) delete st[k];
    Object.assign(st, neuf, data && data.etat ? fusionner(data.etat, neuf) : {});
  } else if (data && data.etat) {
    const f = fusionner(st, data.etat);
    Object.assign(f, st.compte ? fusionnerGels(st, data.etat, f.jours)
      : { gelsAttente: { plus: Math.max(0, f.gels - (data.etat.gels || 0)), jours: [] } }); // première connexion de l'appareil
    Object.assign(st, f);
  }
  if (data && data.etat) appliquerAdmin(data.etat);
  st.compte = Compte.synchro = Compte.user.id;
  ecrireLocal();
  appliquerGels(); // avec les jours pratiqués sur les autres appareils
  await envoyer();
  await lirePlus();
  verifierBadges();
  // Rafraîchit l'écran affiché avec la progression fusionnée
  rafraichirVue();
}
// Tuply Plus enregistré sur le compte (code, ou offert/retiré depuis l'admin)
async function lirePlus() {
  try {
    const { data, error } = await sb.rpc("mon_plus");
    if (error || !data) return;
    const avant = !!st.plusDemo;
    st.plusDemo = !!data.plus; st.plusCode = !!data.plus; st.plusJusqu = data.jusqu || null;
    if (avant !== st.plusDemo) {
      if (!st.plusDemo && typeof GELS_MAX === "function") st.gels = Math.min(st.gels || 0, GELS_MAX());
      save();
      rafraichirVue();
    }
  } catch (e) { /* hors ligne : on garde l'état connu */ }
}
// Appli rouverte un autre jour sans avoir été fermée : série et gels à jour
let jourAffiche = jour();
document.addEventListener("visibilitychange", () => {
  if (document.hidden || jourAffiche === jour()) return;
  jourAffiche = jour();
  rafraichirVue();
  synchroniser();
});
// Appelé par save() dans app.js : on regroupe les envois
window.apresSauvegarde = () => {
  if (!sb || !Compte.user) return;
  clearTimeout(Compte.timer);
  Compte.timer = setTimeout(envoyer, DELAI_ENVOI_MS);
};

/* ---------- Messages d'erreur en français ---------- */
// Erreurs de la base (table progression) : on dit la vraie cause, pour pouvoir la corriger
function erreurBase(e, defaut) {
  const m = (e && (e.message || "")) + " " + (e && e.code || "");
  console.warn("Supabase :", e);
  if (/PGRST205|42P01|does not exist|Could not find the table/i.test(m))
    return "La base en ligne n'est pas prête : la table « progression » n'existe pas. Lance le fichier supabase/schema.sql dans Supabase (SQL Editor). Ta progression reste sur cet appareil.";
  if (/42501|permission denied/i.test(m))
    return "La base en ligne refuse l'accès à la table « progression ». Relance le fichier supabase/schema.sql dans Supabase (SQL Editor). Ta progression reste sur cet appareil.";
  if (/Failed to fetch|NetworkError|network|Load failed/i.test(m))
    return "Impossible de joindre le serveur (pas de connexion ?). Ta progression reste enregistrée sur cet appareil.";
  return defaut || "La synchronisation a échoué (" + (e.code || e.message || "erreur inconnue") + "). Ta progression reste enregistrée sur cet appareil.";
}
function erreurCompte(e) {
  const m = (e && (e.message || e.error_description)) || String(e);
  if (/Invalid login credentials/i.test(m)) return "E-mail ou mot de passe incorrect.";
  if (/already registered|already been registered/i.test(m)) return "Un compte existe déjà avec cet e-mail. Connecte-toi plutôt.";
  if (/Email not confirmed/i.test(m)) return "Confirme d'abord ton adresse : clique sur le lien reçu par e-mail.";
  if (/Password should be|weak password/i.test(m)) return "Ce mot de passe est trop faible. Choisis-en un plus long (8 caractères au moins).";
  if (/invalid.*email|email.*invalid|validate email/i.test(m)) return "Cette adresse e-mail n'est pas valide.";
  if (/rate limit|too many/i.test(m)) return "Trop d'essais d'affilée. Réessaie dans quelques minutes.";
  if (/Failed to fetch|NetworkError|network/i.test(m)) return "Pas de connexion internet. Réessaie quand tu es connecté.";
  if (/Database error saving new user/i.test(m)) return "Ce pseudo vient d'être pris par quelqu'un d'autre. Choisis-en un autre.";
  return "Une erreur est survenue : " + m;
}

/* ---------- Écran « Ton compte » ---------- */
let modeCompte = "creer";
function vueCompte() {
  montrer("compte");
  if (!sb) {
    $("#c-form").hidden = true;
    $("#c-info").textContent = "Les comptes ne sont pas encore activés dans cette version de Tuply.";
    return;
  }
  $("#c-form").hidden = false;
  if (Compte.recuperation) return modeNouveauMdp();
  $("#c-email-l").hidden = false;
  $("#c-modes").hidden = false;
  if (Compte.user) return go({ v: "params" }, true);
  $("#c-info").textContent = "Un compte sert à retrouver ta progression si tu changes d'appareil (téléphone ou ordinateur). Il reste facultatif.";
  changerMode(modeCompte);
}
function changerMode(m) {
  modeCompte = m;
  $$("#c-modes button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.mode === m ? "true" : "false"));
  $("#c-pseudo-l").hidden = m !== "creer";
  $("#c-accord-l").hidden = m !== "creer";
  $("#c-mdp").autocomplete = m === "creer" ? "new-password" : "current-password";
  $("#c-go").textContent = m === "creer" ? "Créer mon compte" : "Me connecter";
  $("#c-oubli").hidden = m === "creer";
  $("#c-msg").hidden = true;
}
// Retour depuis l'e-mail « mot de passe oublié » : on choisit un nouveau mot de passe
function modeNouveauMdp() {
  $("#c-info").textContent = "Choisis ton nouveau mot de passe.";
  $("#c-modes").hidden = true;
  $("#c-email-l").hidden = true;
  $("#c-pseudo-l").hidden = true;
  $("#c-accord-l").hidden = true;
  $("#c-oubli").hidden = true;
  $("#c-mdp").autocomplete = "new-password";
  $("#c-go").textContent = "Changer mon mot de passe";
}
function messageCompte(t, type = "ko") { const m = $("#c-msg"); m.className = "msg " + type; m.textContent = t; m.hidden = false; }

async function validerCompte(e) {
  e.preventDefault();
  if (Compte.recuperation) {
    const mdp = $("#c-mdp").value;
    if (mdp.length < 8) return messageCompte("Le mot de passe doit faire au moins 8 caractères.");
    const { error } = await sb.auth.updateUser({ password: mdp });
    if (error) return messageCompte(erreurCompte(error));
    Compte.recuperation = false;
    $("#c-mdp").value = "";
    go({ v: "params" }, true);
    return;
  }
  const email = $("#c-email").value.trim(), mdp = $("#c-mdp").value, pseudo = $("#c-pseudo").value.trim();
  if (!/^\S+@\S+\.\S+$/.test(email)) return messageCompte("Cette adresse e-mail n'est pas valide.");
  if (mdp.length < 8) return messageCompte("Le mot de passe doit faire au moins 8 caractères.");
  if (modeCompte === "creer" && !pseudo) return messageCompte("Choisis un pseudo (il peut être inventé).");
  if (modeCompte === "creer" && pseudo.length < 2) return messageCompte("Ton pseudo doit faire au moins 2 caractères.");
  if (modeCompte === "creer" && !$("#c-accord").checked) return messageCompte("Accepte les conditions d'utilisation et la politique de confidentialité pour créer un compte.");
  const b = $("#c-go");
  b.disabled = true;
  try {
    if (modeCompte === "creer") {
      if ((await pseudoLibre(pseudo)) === false) return messageCompte("Ce pseudo est déjà pris. Choisis-en un autre.");
      const { data, error } = await sb.auth.signUp({ email, password: mdp, options: { data: { pseudo }, emailRedirectTo: URL_WEB } });
      if (error) throw error;
      // Adresse déjà vérifiée : Supabase renvoie un faux compte, sans identité
      if (data.user && !data.session && !(data.user.identities || []).length) throw new Error("User already registered");
      Compte.pseudo = pseudo;
      // Avec la vérification par e-mail, pas de session tant que le lien reçu n'est pas ouvert :
      // la connexion échoue et on affiche le message qui le demande.
      if (!data.session) {
        const { error: e2 } = await sb.auth.signInWithPassword({ email, password: mdp });
        if (e2) {
          changerMode("connexion");
          return messageCompte(erreurCompte(e2), "info");
        }
      }
    } else {
      const { error } = await sb.auth.signInWithPassword({ email, password: mdp });
      if (error) throw error;
    }
    $("#c-mdp").value = "";
    go({ v: "params" }, true);
  } catch (err) {
    messageCompte(erreurCompte(err));
  } finally {
    b.disabled = false;
  }
}
async function motDePasseOublie() {
  const email = $("#c-email").value.trim();
  if (!/^\S+@\S+\.\S+$/.test(email)) return messageCompte("Écris d'abord ton adresse e-mail ci-dessus.");
  const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: URL_WEB });
  messageCompte(error ? erreurCompte(error) : "Si un compte existe avec cette adresse, un e-mail pour changer le mot de passe vient d'être envoyé.", error ? "ko" : "info");
}

/* ---------- Pseudo unique ---------- */
// Vrai si libre, faux si pris, null si on ne peut pas vérifier (hors ligne, serveur pas à jour)
async function pseudoLibre(pseudo) {
  try {
    const { data, error } = await sb.rpc("pseudo_disponible", { p_pseudo: pseudo });
    return error ? null : data;
  } catch (e) { return null; }
}
async function changerPseudo(pseudo) {
  pseudo = pseudo.trim();
  if (pseudo.length < 2) return "Ton pseudo doit faire au moins 2 caractères.";
  try {
    const { data, error } = await sb.rpc("changer_pseudo", { p_pseudo: pseudo });
    if (error) return error.code === "PGRST202" || error.code === "42883" ? "Le changement de pseudo n'est pas encore installé sur le serveur." : "Impossible de joindre le serveur pour le moment.";
    if (data === "pris") return "Ce pseudo est déjà pris. Choisis-en un autre.";
    if (data !== "ok") return "Ce pseudo n'est pas valide (2 à 30 caractères).";
  } catch (e) { return "Pas de connexion : réessaie plus tard."; }
  Compte.pseudo = pseudo;
  Compte.pseudoPris = false;
  return null;
}

/* ---------- Carte « Compte » des paramètres ---------- */
function majCarteCompte() {
  const c = $("#compte-card");
  if (!c) return;
  if (!sb) {
    c.innerHTML = `<b>Ta progression</b><p class="mu small">Elle est enregistrée sur cet appareil.</p>`;
    return;
  }
  if (!Compte.user) {
    c.innerHTML = `<b>Ta progression</b><p class="mu small">Elle est enregistrée sur cet appareil seulement. Crée un compte pour la retrouver sur un autre appareil.</p>
      <button class="btn" data-go="compte">Créer un compte ou me connecter</button>`;
    return;
  }
  const h = Compte.derniere ? Compte.derniere.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }) : null;
  c.innerHTML = `<b>Connecté${Compte.pseudo ? " : " + esc(Compte.pseudo) : ""}</b>
    <p class="mu small">${esc(Compte.user.email || "")}<br>${h ? `Progression sauvegardée en ligne à ${h}.` : "Synchronisation…"}</p>
    ${Compte.erreur ? `<p class="small" style="color:var(--ko-ink)">${esc(Compte.erreur)}</p>` : ""}
    ${Compte.pseudoPris ? `<p class="small" style="color:var(--ko-ink)">Le pseudo « ${esc(Compte.pseudo)} » est déjà pris par un autre compte. Choisis-en un autre pour que tes amis te trouvent.</p>` : ""}
    <details class="pseudo-bloc"${Compte.pseudoPris ? " open" : ""}><summary class="link">Changer de pseudo</summary>
      <div class="amis-champ"><input id="c-nv-pseudo" maxlength="30" autocomplete="off" autocapitalize="off" placeholder="Nouveau pseudo"><button class="btn" id="c-nv-go">Changer</button></div>
      <p class="small" id="c-nv-msg" hidden></p></details>
    <button class="btn alt" id="c-deco">Me déconnecter</button>
    <button class="link plain" id="c-suppr" style="color:var(--ko-ink)">Supprimer mon compte</button>`;
  $("#c-nv-go").onclick = async (e) => {
    const b = e.currentTarget, msg = $("#c-nv-msg");
    b.disabled = true;
    const err = await changerPseudo($("#c-nv-pseudo").value);
    b.disabled = false;
    if (err) { msg.textContent = err; msg.style.color = "var(--ko-ink)"; msg.hidden = false; return; }
    majCarteCompte();
  };
  $("#c-deco").onclick = async () => {
    await envoyer();
    await sb.auth.signOut();
  };
  $("#c-suppr").onclick = async (e) => {
    const b = e.currentTarget;
    if (!b.dataset.confirm) { b.dataset.confirm = "1"; b.textContent = "Appuie encore : le compte et la sauvegarde en ligne seront effacés"; return; }
    b.disabled = true;
    const { error } = await sb.rpc("supprimer_mon_compte");
    if (error) { b.disabled = false; Compte.erreur = erreurCompte(error); return majCarteCompte(); }
    await sb.auth.signOut();
    Compte.erreur = null;
    majCarteCompte();
    const p = $("#compte-card");
    p.insertAdjacentHTML("afterbegin", `<div class="msg info">Ton compte a été supprimé. Ta progression reste sur cet appareil.</div>`);
  };
}

/* ---------- Avis pour le développeur (table « avis ») ---------- */
// Tout le monde peut envoyer un avis, avec ou sans compte. Personne ne peut relire les avis depuis l'appli.
window.emailCompte = () => (Compte.user && Compte.user.email) || "";
/* Amis : tout passe par des fonctions Supabase qui ne renvoient que des pseudos. */
const TEXTES_AMIS = {
  envoye: "Demande envoyée ! Elle apparaîtra quand ton ami l'acceptera.", accepte: "Vous êtes maintenant amis !",
  introuvable: "Aucun compte avec ce pseudo.", plusieurs: "Plusieurs comptes ont ce pseudo : demande à ton ami d'en choisir un plus original.",
  soi: "C'est ton propre pseudo !", deja: "Vous êtes déjà amis.", trop: "Trop de demandes aujourd'hui, réessaie demain.",
};
async function appelAmis(fn, args) {
  if (!sb || !Compte.user) return { ok: false, erreur: "Connecte-toi pour gérer tes amis." };
  try {
    const { data, error } = await sb.rpc(fn, args);
    if (error) return { ok: false, erreur: error.code === "PGRST202" || error.code === "42883" ? "Les amis ne sont pas encore installés sur le serveur." : "Impossible de joindre le serveur pour le moment." };
    return { ok: true, data };
  } catch (e) { return { ok: false, erreur: "Pas de connexion : réessaie plus tard." }; }
}
window.queteAmis = () => appelAmis("quete_amis", {});
window.amis = {
  liste: () => appelAmis("amis_liste", {}),
  demander: async (pseudo) => {
    const r = await appelAmis("amis_demander", { p_pseudo: pseudo });
    if (!r.ok) return { ok: false, texte: r.erreur };
    return { ok: r.data === "envoye" || r.data === "accepte", texte: TEXTES_AMIS[r.data] || "Erreur inattendue." };
  },
  repondre: (id, oui) => appelAmis("amis_repondre", { p_de: id, p_accepter: oui }),
  retirer: (id) => appelAmis("amis_retirer", { p_ami: id }),
};
/* Ligue : les XP partent vers Supabase, qui fait le classement et limite les envois. */
let ligueEnvoi = false;
async function envoyerLigue() {
  if (!sb || !Compte.user || ligueEnvoi || !(st.ligueAttente > 0)) return;
  ligueEnvoi = true;
  try {
    const { data, error } = await sb.rpc("ligue_ajouter_xp", { p_xp: Math.min(st.ligueAttente, 40) });
    if (!error && data > 0) { st.ligueAttente = Math.max(0, st.ligueAttente - data); save(); }
    if (!error && st.ligueAttente > 0) setTimeout(envoyerLigue, 21000);
  } catch (e) { /* hors ligne : on réessaiera */ }
  ligueEnvoi = false;
}
window.ligueGain = (xp) => {
  if (!sb || !Compte.user) return;
  st.ligueAttente = Math.min(400, (st.ligueAttente || 0) + xp);
  setTimeout(envoyerLigue, 300);
};
window.ligueEtat = async () => {
  if (!sb || !Compte.user) return { ok: false, erreur: "Connecte-toi pour voir la ligue." };
  try {
    await envoyerLigue();
    const { data, error } = await sb.rpc("ligue_etat");
    if (error) {
      if (error.code === "PGRST202" || error.code === "42883") return { ok: false, erreur: "La ligue n'est pas encore installée sur le serveur." };
      return { ok: false, erreur: "Impossible de charger le classement pour le moment." };
    }
    return { ok: true, etat: data };
  } catch (e) { return { ok: false, erreur: "Pas de connexion : réessaie plus tard." }; }
};
window.activerPlus = async (code) => {
  if (!sb) return { ok: false, erreur: "Le serveur n'est pas configuré." };
  if (!Compte.user) return { ok: false, erreur: "Connecte-toi d'abord à ton compte (Profil › Paramètres)." };
  const plateforme = window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform() ? "android" : "web";
  const v = (document.getElementById("version") || {}).textContent || "";
  try {
    const { data, error } = await sb.rpc("plus_activer", { p_code: code, p_version: (v.match(/[\d.]+/) || [""])[0], p_plateforme: plateforme, p_pseudo: Compte.pseudo || null });
    if (error) {
      if (/trop/i.test(error.message)) return { ok: false, erreur: "Trop d'essais. Réessaie dans une heure." };
      if (error.code === "PGRST202" || error.code === "42883") return { ok: false, erreur: "L'accès test n'est pas encore installé sur le serveur." };
      return { ok: false, erreur: "Impossible de vérifier le code pour le moment." };
    }
    return data ? { ok: true } : { ok: false, erreur: "Ce code n'est pas valide." };
  } catch (e) { return { ok: false, erreur: "Pas de connexion : réessaie plus tard." }; }
};
if (sb) window.envoyerAvis = async (a) => {
  const { error } = await sb.from("avis").insert({ ...a, user_id: Compte.user ? Compte.user.id : null });
  if (!error) return null;
  if (error.code === "PGRST205" || error.code === "42P01") return "L'envoi des avis n'est pas encore prêt côté serveur (table « avis » manquante). Réessaie plus tard.";
  if (error.code === "42501") return "Le serveur a refusé l'avis. Réessaie plus tard.";
  return /fetch|network/i.test(error.message || "") ? "Pas de connexion internet. Réessaie quand tu seras connecté." : "L'envoi a échoué. Réessaie dans un moment.";
};

/* ---------- Proposition de compte en fin de leçon ---------- */
window.proposerCompte = (r) => {
  const box = $("#d-compte");
  box.innerHTML = "";
  if (!sb || Compte.user || r.defis) return;
  const n = st.faites.length - st.sautes.length;
  const seuil = st.compteProposeA == null ? PROPOSER_APRES : st.compteProposeA + REPROPOSER_TOUTES;
  if (n < seuil) return;
  box.innerHTML = `<div class="card stack"><b>Ne perds pas ta progression</b>
    <p class="mu small">Avec un compte gratuit, tu retrouves tes leçons, ta série et tes badges sur n'importe quel appareil, dans l'app ou sur le site.</p>
    <div class="pair"><button class="btn alt" id="dc-plus-tard">Plus tard</button><button class="btn" data-go="compte">Créer un compte</button></div></div>`;
  $("#dc-plus-tard").onclick = () => { st.compteProposeA = n; save(); box.innerHTML = ""; };
};

/* ---------- Démarrage ---------- */
$("#c-form").addEventListener("submit", validerCompte);
$("#c-oubli").onclick = motDePasseOublie;
$$("#c-modes button").forEach((b) => (b.onclick = () => changerMode(b.dataset.mode)));
if (sb) {
  sb.auth.onAuthStateChange((evenement, session) => {
    const avant = Compte.user && Compte.user.id;
    if (evenement === "PASSWORD_RECOVERY") { Compte.recuperation = true; setTimeout(() => go({ v: "compte" }, true), 0); }
    Compte.user = session ? session.user : null;
    if (!Compte.user) { Compte.derniere = null; Compte.pseudo = ""; }
    majCarteCompte();
    // Connexion (ou session retrouvée au démarrage) : on fusionne avec la sauvegarde en ligne
    if (Compte.user && Compte.user.id !== avant) setTimeout(synchroniser, 0);
  });
}
