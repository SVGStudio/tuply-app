/*
  Tuply : tableau de bord admin (Paramètres › Tableau de bord admin).

  Visible seulement pour les comptes de la table « admins » (aujourd'hui : natleboss50).
  La sécurité est côté serveur : chaque fonction admin_* de Supabase vérifie que la personne
  connectée est admin. Ce fichier ne fait que montrer les écrans.
  Onglets : vue d'ensemble, utilisateurs (XP, gels, ligue, pseudo, suspension…), notifications, avis, Tuply Plus.
*/
"use strict";

const Admin = { ok: false, verifie: null, onglet: "stats", users: null, tri: "recents", filtre: "", detail: null, notifCible: null };

async function rpcAdmin(fn, args = {}) {
  try {
    const { data, error } = await sb.rpc(fn, args);
    if (error) {
      console.warn("Admin :", fn, error);
      if (error.code === "42501" || /réservé/.test(error.message || "")) return { err: "Accès refusé : ce compte n'est pas admin." };
      if (error.code === "PGRST202" || error.code === "42883") return { err: "Cette fonction n'est pas encore installée sur le serveur." };
      return { err: "Erreur du serveur : " + (error.message || error.code) };
    }
    return { data };
  } catch (e) { return { err: "Pas de connexion : réessaie plus tard." }; }
}

/* ---------- Accès : le bouton n'apparaît que pour un admin ---------- */
window.majAccesAdmin = async () => {
  const b = $("#prm-admin");
  if (!sb || !Compte.user) { Admin.ok = false; Admin.verifie = null; if (b) b.hidden = true; return false; }
  if (Admin.verifie !== Compte.user.id) {
    try {
      const { data, error } = await sb.rpc("est_admin");
      Admin.ok = !error && data === true;
      if (!error) Admin.verifie = Compte.user.id;
    } catch (e) { Admin.ok = false; }
  }
  if (b) b.hidden = !Admin.ok;
  return Admin.ok;
};
if (sb) sb.auth.onAuthStateChange(() => { Admin.verifie = null; Admin.users = null; setTimeout(window.majAccesAdmin, 600); });

/* ---------- Petits outils ---------- */
const fmtDate = (d, heure = true) => {
  if (!d) return "—";
  const x = new Date(d);
  return heure ? x.toLocaleString("fr-FR", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })
    : x.toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" });
};
const fmtNb = (n) => {
  const v = Number(n);
  if (!isFinite(v)) return String(n);
  return Math.abs(v) >= 1e12 ? v.toExponential(2) : v.toLocaleString("fr-FR");
};
const ilYa = (d) => {
  if (!d) return "jamais";
  const s = (Date.now() - new Date(d)) / 1000;
  if (s < 90) return "à l'instant";
  if (s < 3600) return `il y a ${Math.round(s / 60)} min`;
  if (s < 86400) return `il y a ${Math.round(s / 3600)} h`;
  return `il y a ${Math.round(s / 86400)} j`;
};
const nomDivision = (d) => (typeof DIVISIONS !== "undefined" && DIVISIONS[(d || 1) - 1] ? DIVISIONS[(d || 1) - 1].nom : "Division " + d);
function msgAdmin(el, texte, type = "ok") {
  if (!el) return;
  el.className = "msg " + type;
  el.textContent = texte;
  el.hidden = false;
}
// Bouton à confirmer : le premier appui change le texte, le second lance l'action
function confirmer(b, texte) {
  if (b.dataset.confirm === "1") return true;
  b.dataset.ancien = b.textContent;
  b.dataset.confirm = "1";
  b.textContent = texte;
  setTimeout(() => { if (b.dataset.confirm === "1") { b.dataset.confirm = ""; b.textContent = b.dataset.ancien; } }, 5000);
  return false;
}

/* ---------- Écran ---------- */
window.vueAdmin = async () => {
  montrer("admin");
  const corps = $("#adm-corps");
  if (!(await window.majAccesAdmin())) {
    $("#adm-onglets").hidden = true;
    corps.innerHTML = `<div class="msg ko">Cet écran est réservé à l'admin de Tuply. Connecte-toi avec le compte admin.</div>`;
    return;
  }
  $("#adm-onglets").hidden = false;
  ouvrirOnglet(Admin.onglet);
};
$$("#adm-onglets button").forEach((b) => (b.onclick = () => { Admin.detail = null; ouvrirOnglet(b.dataset.onglet); }));
function ouvrirOnglet(o) {
  Admin.onglet = o;
  $$("#adm-onglets button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.onglet === o ? "true" : "false"));
  ({ stats: ongletStats, users: ongletUsers, notifs: ongletNotifs, avis: ongletAvis, plus: ongletPlus, pubs: ongletPubs })[o]();
}
const chargement = () => ($("#adm-corps").innerHTML = `<p class="mu">Chargement…</p>`);
const erreurOnglet = (e) => ($("#adm-corps").innerHTML = `<div class="msg ko">${esc(e)}</div>`);

/* ---------- Vue d'ensemble ---------- */
async function ongletStats() {
  chargement();
  const { data: s, err } = await rpcAdmin("admin_stats");
  if (err) return erreurOnglet(err);
  const tuile = (n, l, sub) => `<div class="adm-tuile"><b>${esc(fmtNb(n))}</b><span>${esc(l)}</span>${sub ? `<small>${esc(sub)}</small>` : ""}</div>`;
  $("#adm-corps").innerHTML = `
    <h2 class="h2">Comptes</h2>
    <div class="adm-tuiles">
      ${tuile(s.comptes, "comptes", `+${s.nouveaux_7j} cette semaine`)}
      ${tuile(s.actifs_24h, "actifs (24 h)")}
      ${tuile(s.actifs_7j, "actifs (7 jours)")}
      ${tuile(s.suspendus, "suspendus")}
    </div>
    <h2 class="h2">Apprentissage</h2>
    <div class="adm-tuiles">
      ${tuile(s.xp_total, "XP gagnés", "au total, comptes en ligne")}
      ${tuile(s.lecons, "leçons terminées")}
      ${tuile(s.ligue_semaine, "joueurs en ligue", `${fmtNb(s.xp_ligue_semaine)} XP cette semaine`)}
      ${tuile(s["amitiés"], "amitiés")}
    </div>
    <h2 class="h2">Appareils et retours</h2>
    <div class="adm-tuiles">
      ${tuile(s.appareils, "appareils", `${s.appareils_7j} vus cette semaine`)}
      ${tuile(s.appareils_android, "Android")}
      ${tuile(s.appareils_web, "web et site")}
      ${tuile(s.avis, "avis", s.note_moyenne ? `note moyenne ${s.note_moyenne} / 5` : "")}
      ${tuile(s.plus, "comptes Tuply Plus (test)")}
      ${tuile(s.notifs, "notifications envoyées")}
    </div>
    <p class="mu small">Les appareils sont comptés dès qu'ils ouvrent une version de Tuply qui reçoit les annonces.</p>
    <button class="btn alt" id="adm-rafraichir">Rafraîchir</button>`;
  $("#adm-rafraichir").onclick = ongletStats;
}

/* ---------- Utilisateurs ---------- */
async function chargerUsers(forcer) {
  if (Admin.users && !forcer) return null;
  const { data, err } = await rpcAdmin("admin_utilisateurs");
  if (err) return err;
  Admin.users = data || [];
  return null;
}
async function ongletUsers() {
  if (Admin.detail) return ficheUser(Admin.detail);
  chargement();
  const err = await chargerUsers(true);
  if (err) return erreurOnglet(err);
  $("#adm-corps").innerHTML = `
    <div class="adm-outils">
      <input id="adm-cherche" type="search" placeholder="Chercher un pseudo ou un e-mail" value="${esc(Admin.filtre)}" autocomplete="off" autocapitalize="off">
      <select id="adm-tri" aria-label="Trier">
        <option value="recents">Plus récents</option><option value="xp">Plus d'XP</option>
        <option value="actifs">Dernière activité</option><option value="semaine">XP de la semaine</option>
      </select>
    </div>
    <p class="mu small" id="adm-compte-users"></p>
    <div class="stack" id="adm-liste"></div>`;
  $("#adm-tri").value = Admin.tri;
  $("#adm-cherche").oninput = (e) => { Admin.filtre = e.target.value; listeUsers(); };
  $("#adm-tri").onchange = (e) => { Admin.tri = e.target.value; listeUsers(); };
  listeUsers();
}
function listeUsers() {
  const f = Admin.filtre.trim().toLowerCase();
  let u = Admin.users.filter((x) => !f || (x.pseudo || "").toLowerCase().includes(f) || (x.email || "").toLowerCase().includes(f));
  const cle = { recents: (x) => x.cree, xp: (x) => Number(x.xp), actifs: (x) => x.maj || "", semaine: (x) => x.xp_semaine }[Admin.tri];
  u = [...u].sort((a, b) => (cle(a) < cle(b) ? 1 : cle(a) > cle(b) ? -1 : 0));
  $("#adm-compte-users").textContent = `${u.length} compte${u.length > 1 ? "s" : ""}${f ? " trouvé" + (u.length > 1 ? "s" : "") : ""}`;
  $("#adm-liste").innerHTML = u.map((x) => `
    <button class="row adm-user" data-uid="${x.id}">
      <span class="ami-av">${esc((x.pseudo || "?").slice(0, 1).toUpperCase())}</span>
      <span class="adm-user-txt"><b>${esc(x.pseudo || "(sans pseudo)")}
        ${x.admin ? `<span class="adm-tag">Admin</span>` : ""}${x.plus ? `<span class="adm-tag plus">Plus</span>` : ""}${x.suspendu ? `<span class="adm-tag ko">Suspendu</span>` : ""}</b>
        <span class="s">${esc(x.email || "")} · actif ${ilYa(x.maj)}</span></span>
      <span class="adm-user-xp"><b>${esc(fmtNb(x.xp))}</b><span class="s">XP</span></span>
    </button>`).join("") || `<p class="mu">Aucun compte.</p>`;
  $$("#adm-liste [data-uid]").forEach((b) => (b.onclick = () => { Admin.detail = b.dataset.uid; ficheUser(b.dataset.uid); }));
}

async function ficheUser(id) {
  chargement();
  const err = await chargerUsers(false);
  if (err) return erreurOnglet(err);
  const u = Admin.users.find((x) => x.id === id);
  if (!u) { Admin.detail = null; return ongletUsers(); }
  const { data: d, err: e2 } = await rpcAdmin("admin_utilisateur", { p_id: id });
  if (e2) return erreurOnglet(e2);
  const e = d.etat || {};
  const nb = (a) => (Array.isArray(a) ? a.length : 0);
  const protege = u.admin;
  $("#adm-corps").innerHTML = `
    <button class="link plain adm-retour" id="adm-retour">‹ Tous les utilisateurs</button>
    <div class="card stack">
      <div class="adm-tete"><span class="ami-av grand">${esc((u.pseudo || "?").slice(0, 1).toUpperCase())}</span>
        <div><h2 class="h2">${esc(u.pseudo || "(sans pseudo)")}</h2><p class="mu small">${esc(u.email || "")}</p></div></div>
      <div class="adm-infos">
        <span>Compte créé</span><b>${fmtDate(u.cree)}</b>
        <span>Dernière connexion</span><b>${fmtDate(u.connexion)}</b>
        <span>Dernière synchro</span><b>${fmtDate(u.maj)}</b>
        <span>Dernier jour actif</span><b>${esc(u.dernier_jour || "—")}</b>
        <span>Leçons terminées</span><b>${nb(e.faites) - nb(e.sautes)}</b>
        <span>Jours actifs</span><b>${nb(e.jours)}</b>
        <span>Badges</span><b>${nb(e.badges)}</b>
        <span>Défis réussis</span><b>${Object.keys(e.defisOk || {}).length}</b>
        <span>Appareils</span><b>${(d.appareils || []).map((a) => `${a.plateforme} (${ilYa(a.vu)})`).join(", ") || "—"}</b>
        <span>Amis</span><b>${esc((d.amis || []).join(", ") || "—")}</b>
        <span>Statut</span><b>${u.suspendu ? `Suspendu jusqu'au ${fmtDate(u.suspendu_jusque)}` : "Actif"}${u.plus ? " · Tuply Plus (test)" : ""}${u.admin ? " · Admin" : ""}</b>
      </div>
      <p class="mu small adm-id">Identifiant : ${esc(u.id)}</p>
    </div>

    <h2 class="h2">XP</h2>
    <div class="card stack">
      <p>Total actuel : <b>${esc(fmtNb(u.xp))} XP</b></p>
      <div class="adm-ligne"><input id="adm-xp" type="number" min="0" max="10000000" value="${Number(u.xp) <= 10000000 ? Number(u.xp) : 0}"><button class="btn" id="adm-xp-go">Enregistrer</button></div>
      <div class="adm-puces">${[10, 50, 100, 500, -10, -50, -100].map((n) => `<button class="adm-puce" data-dxp="${n}">${n > 0 ? "+" : ""}${n}</button>`).join("")}</div>
      <p class="mu small">L'appareil de la personne reprend la nouvelle valeur à sa prochaine synchronisation (à l'ouverture de l'appli ou à la prochaine sauvegarde).</p>
      <div class="msg" id="adm-xp-msg" hidden></div>
    </div>

    <h2 class="h2">Série et objectif</h2>
    <div class="card stack">
      <label class="adm-champ"><span>Gels de série</span><div class="adm-ligne"><input id="adm-gels" type="number" min="0" max="50" value="${Number(e.gels) || 0}"><button class="btn" id="adm-gels-go">Enregistrer</button></div></label>
      <div><b>Objectif du jour</b></div>
      <div class="modes" id="adm-obj">${[10, 20, 30, 50].map((n) => `<button type="button" data-obj="${n}" aria-pressed="${(e.objectif || 20) === n}">${n} XP</button>`).join("")}</div>
      <div class="msg" id="adm-serie-msg" hidden></div>
    </div>

    <h2 class="h2">Ligue de la semaine</h2>
    <div class="card stack">
      <label class="adm-champ"><span>Division</span><select id="adm-div">${[1, 2, 3, 4, 5, 6, 7, 8].map((n) => `<option value="${n}"${n === u.division ? " selected" : ""}>${n} · ${esc(nomDivision(n))}</option>`).join("")}</select></label>
      <label class="adm-champ"><span>XP de la semaine</span><input id="adm-xpsem" type="number" min="0" max="100000" value="${u.xp_semaine}"></label>
      <button class="btn" id="adm-ligue-go">Enregistrer la ligue</button>
      ${(d.ligues || []).length ? `<p class="mu small">Semaines passées : ${d.ligues.map((l) => `${esc(l.semaine)} (${l.xp} XP)`).join(", ")}</p>` : ""}
      <div class="msg" id="adm-ligue-msg" hidden></div>
    </div>

    <h2 class="h2">Tuply Plus</h2>
    <div class="card stack">
      <p id="adm-plus-etat" class="mu">Chargement…</p>
      <div class="adm-puces"><button class="adm-puce" data-plus="mois">Offrir 1 mois</button><button class="adm-puce" data-plus="an">Offrir 1 an</button>
        <button class="adm-puce" data-plus="vie">Offrir à vie</button><button class="adm-puce ko" data-plus="retirer">Retirer Tuply Plus</button></div>
      <p class="mu small">La personne le reçoit à sa prochaine synchronisation (à l'ouverture de l'appli), sur tous ses appareils.</p>
      <div class="msg" id="adm-plus-msg" hidden></div>
    </div>

    <h2 class="h2">Pseudo</h2>
    <div class="card stack">
      <div class="adm-ligne"><input id="adm-pseudo" maxlength="30" value="${esc(u.pseudo || "")}" autocomplete="off" autocapitalize="off"><button class="btn" id="adm-pseudo-go">Changer</button></div>
      <div class="msg" id="adm-pseudo-msg" hidden></div>
    </div>

    <h2 class="h2">Message</h2>
    <div class="card stack">
      <p class="mu small">Envoie une notification à ce compte seulement (sur ses appareils connectés).</p>
      <button class="btn alt" id="adm-ecrire">Écrire une notification à ${esc(u.pseudo || "ce compte")}</button>
    </div>

    ${(d.avis || []).length ? `<h2 class="h2">Ses avis</h2><div class="card stack">${d.avis.map((a) => `<p class="small"><b>${esc(a.type)}</b> · ${fmtDate(a.cree)}<br>${esc(a.message)}</p>`).join("")}</div>` : ""}

    <h2 class="h2">Modération</h2>
    <div class="card stack">
      ${protege ? `<p class="mu small">Un compte admin ne peut pas être suspendu ni supprimé.</p>` : `
      <div><b>Suspendre le compte</b><span class="s mu small" style="display:block">La personne est déconnectée et ne peut plus se connecter pendant ce temps. Sa progression reste sur son appareil.</span></div>
      <div class="adm-puces">
        <button class="adm-puce" data-susp="24">24 heures</button><button class="adm-puce" data-susp="168">7 jours</button>
        <button class="adm-puce" data-susp="720">30 jours</button><button class="adm-puce ko" data-susp="sans">Sans fin</button>
        ${u.suspendu ? `<button class="adm-puce ok" data-susp="0">Lever la suspension</button>` : ""}
      </div>`}
      <button class="btn alt" id="adm-reset">Remettre la progression à zéro</button>
      ${protege ? "" : `<button class="link plain adm-danger" id="adm-suppr">Supprimer le compte</button>`}
      <div class="msg" id="adm-mod-msg" hidden></div>
    </div>`;

  const apres = async (msgEl, texte) => { msgAdmin(msgEl, texte); await chargerUsers(true); };
  $("#adm-retour").onclick = () => { Admin.detail = null; ongletUsers(); };
  const modifier = async (champs, msgEl, texte) => {
    const { err } = await rpcAdmin("admin_modifier", { p_id: id, p_champs: champs });
    if (err) return msgAdmin(msgEl, err, "ko");
    await apres(msgEl, texte);
    if (id === (Compte.user && Compte.user.id)) setTimeout(() => window.apresSauvegarde && window.apresSauvegarde(), 0);
  };
  $("#adm-xp-go").onclick = async () => {
    const v = Math.max(0, Math.min(10000000, Math.round(+$("#adm-xp").value || 0)));
    await modifier({ xp: v }, $("#adm-xp-msg"), `XP mis à ${fmtNb(v)}.`);
    ficheUser(id);
  };
  $$("[data-dxp]").forEach((b) => (b.onclick = () => {
    const i = $("#adm-xp");
    i.value = Math.max(0, (+i.value || 0) + +b.dataset.dxp);
  }));
  $("#adm-gels-go").onclick = () => modifier({ gels: Math.max(0, Math.min(50, Math.round(+$("#adm-gels").value || 0))) }, $("#adm-serie-msg"), "Gels enregistrés.");
  $$("#adm-obj button").forEach((b) => (b.onclick = async () => {
    await modifier({ objectif: +b.dataset.obj }, $("#adm-serie-msg"), `Objectif du jour : ${b.dataset.obj} XP.`);
    $$("#adm-obj button").forEach((x) => x.setAttribute("aria-pressed", x === b ? "true" : "false"));
  }));
  $("#adm-ligue-go").onclick = async () => {
    const { err } = await rpcAdmin("admin_ligue", { p_id: id, p_xp_semaine: Math.max(0, Math.round(+$("#adm-xpsem").value || 0)), p_division: +$("#adm-div").value });
    if (err) return msgAdmin($("#adm-ligue-msg"), err, "ko");
    apres($("#adm-ligue-msg"), "Ligue enregistrée.");
  };
  const etatPlus = (p) => {
    if (!p) return "—";
    if (!p.plus) return p.source === "retire" ? "Pas de Tuply Plus (retiré)" : "Pas de Tuply Plus";
    if (p.source === "code") return "Tuply Plus actif (code d'accès)";
    return p.jusqu ? `Tuply Plus offert jusqu'au ${fmtDate(p.jusqu)}` : "Tuply Plus offert à vie";
  };
  rpcAdmin("admin_plus_de", { p_id: id }).then(({ data: p, err: ep }) => { const el = $("#adm-plus-etat"); if (el) el.textContent = ep || etatPlus(p); });
  $$("[data-plus]").forEach((b) => (b.onclick = async () => {
    if (b.dataset.plus === "retirer" && !confirm("Retirer Tuply Plus à ce compte ?")) return;
    const { data: p, err: ep } = await rpcAdmin("admin_offrir_plus", { p_id: id, p_duree: b.dataset.plus });
    if (!ep) $("#adm-plus-etat").textContent = etatPlus(p);
    msgAdmin($("#adm-plus-msg"), ep || "Enregistré.", ep ? "ko" : "ok");
  }));
  $("#adm-pseudo-go").onclick = async () => {
    const { data, err } = await rpcAdmin("admin_pseudo", { p_id: id, p_pseudo: $("#adm-pseudo").value });
    if (err) return msgAdmin($("#adm-pseudo-msg"), err, "ko");
    if (data === "pris") return msgAdmin($("#adm-pseudo-msg"), "Ce pseudo est déjà pris par un autre compte.", "ko");
    if (data !== "ok") return msgAdmin($("#adm-pseudo-msg"), "Pseudo invalide (2 à 30 caractères).", "ko");
    await apres($("#adm-pseudo-msg"), "Pseudo changé.");
    if (id === (Compte.user && Compte.user.id)) Compte.pseudo = $("#adm-pseudo").value.trim();
  };
  $("#adm-ecrire").onclick = () => { Admin.notifCible = id; Admin.detail = null; ouvrirOnglet("notifs"); };
  $$("[data-susp]").forEach((b) => (b.onclick = async () => {
    const v = b.dataset.susp;
    if (v !== "0" && !confirmer(b, "Confirmer ?")) return;
    const { err } = await rpcAdmin("admin_suspendre", { p_id: id, p_heures: v === "sans" ? null : +v });
    if (err) return msgAdmin($("#adm-mod-msg"), err, "ko");
    await chargerUsers(true);
    ficheUser(id);
  }));
  $("#adm-reset").onclick = async (ev) => {
    if (!confirmer(ev.currentTarget, "Appuie encore : leçons, XP, série et badges effacés")) return;
    await modifier({ reset: true }, $("#adm-mod-msg"), "Progression remise à zéro.");
  };
  const suppr = $("#adm-suppr");
  if (suppr) suppr.onclick = async (ev) => {
    if (!confirmer(ev.currentTarget, "Appuie encore : le compte et sa sauvegarde en ligne seront effacés pour de bon")) return;
    const { err } = await rpcAdmin("admin_supprimer", { p_id: id });
    if (err) return msgAdmin($("#adm-mod-msg"), err, "ko");
    Admin.detail = null;
    Admin.users = null;
    ongletUsers();
  };
}

/* ---------- Notifications ---------- */
// Modèles préremplis, en 4 langues
const MODELES_NOTIF = [
  { nom: "Mise à jour", lien: "home", t: {
    fr: ["Nouvelle version de Tuply 🎉", "Des nouveautés t'attendent. Mets l'appli à jour pour en profiter."],
    en: ["New version of Tuply 🎉", "New features are waiting for you. Update the app to enjoy them."],
    de: ["Neue Version von Tuply 🎉", "Neuigkeiten warten auf dich. Aktualisiere die App, um sie zu nutzen."],
    es: ["Nueva versión de Tuply 🎉", "Te esperan novedades. Actualiza la app para disfrutarlas."] } },
  { nom: "Nouveaux défis", lien: "defis", t: {
    fr: ["De nouveaux défis sont arrivés ⚡", "Viens tester tes connaissances avec les défis du jour."],
    en: ["New challenges are here ⚡", "Come and test your skills with today's challenges."],
    de: ["Neue Challenges sind da ⚡", "Teste dein Wissen mit den Challenges des Tages."],
    es: ["Han llegado nuevos retos ⚡", "Pon a prueba tus conocimientos con los retos del día."] } },
  { nom: "Série", lien: "home", t: {
    fr: ["Ta série t'attend 🔥", "5 minutes de Python aujourd'hui pour garder ta série ?"],
    en: ["Your streak is waiting 🔥", "5 minutes of Python today to keep your streak?"],
    de: ["Deine Serie wartet 🔥", "5 Minuten Python heute, um deine Serie zu halten?"],
    es: ["Tu racha te espera 🔥", "¿5 minutos de Python hoy para mantener tu racha?"] } },
  { nom: "Fin de ligue", lien: "ligue", t: {
    fr: ["Dernier jour de ligue 🏆", "La semaine se termine ce soir. Encore quelques XP pour monter de division ?"],
    en: ["Last day of the league 🏆", "The week ends tonight. A few more XP to move up a division?"],
    de: ["Letzter Ligatag 🏆", "Die Woche endet heute Abend. Noch ein paar XP für den Aufstieg?"],
    es: ["Último día de liga 🏆", "La semana termina esta noche. ¿Unos XP más para subir de división?"] } },
  { nom: "Quêtes", lien: "quetes", t: {
    fr: ["Nouvelles quêtes de Tupi 🎁", "Tupi a préparé de nouvelles quêtes pour toi. Viens les découvrir !"],
    en: ["New quests from Tupi 🎁", "Tupi has prepared new quests for you. Come and see!"],
    de: ["Neue Quests von Tupi 🎁", "Tupi hat neue Quests für dich vorbereitet. Schau vorbei!"],
    es: ["Nuevas misiones de Tupi 🎁", "Tupi te ha preparado nuevas misiones. ¡Ven a descubrirlas!"] } },
  { nom: "Week-end", lien: "home", t: {
    fr: ["Week-end Python 🐍", "Profite du week-end pour avancer d'une leçon ou deux."],
    en: ["Python weekend 🐍", "Make the most of the weekend to get through a lesson or two."],
    de: ["Python-Wochenende 🐍", "Nutze das Wochenende für eine oder zwei Lektionen."],
    es: ["Fin de semana Python 🐍", "Aprovecha el fin de semana para avanzar una o dos lecciones."] } },
  { nom: "Tuply Plus", lien: "plus", t: {
    fr: ["Découvre Tuply Plus ✨", "Thèmes, tenues pour Tupi, modules avancés : jette un œil à Tuply Plus."],
    en: ["Discover Tuply Plus ✨", "Themes, outfits for Tupi, advanced modules: take a look at Tuply Plus."],
    de: ["Entdecke Tuply Plus ✨", "Themes, Outfits für Tupi, Fortgeschrittenen-Module: schau dir Tuply Plus an."],
    es: ["Descubre Tuply Plus ✨", "Temas, trajes para Tupi, módulos avanzados: echa un vistazo a Tuply Plus."] } },
  { nom: "Ton avis", lien: "avis", t: {
    fr: ["Merci d'utiliser Tuply 💜", "Ton avis nous aide beaucoup : dis-nous ce que tu penses de l'appli."],
    en: ["Thanks for using Tuply 💜", "Your feedback really helps: tell us what you think of the app."],
    de: ["Danke, dass du Tuply nutzt 💜", "Deine Meinung hilft uns sehr: Sag uns, was du von der App hältst."],
    es: ["Gracias por usar Tuply 💜", "Tu opinión nos ayuda mucho: cuéntanos qué te parece la app."] } },
  { nom: "Maintenance", lien: "", t: {
    fr: ["Maintenance en cours 🛠️", "Les comptes en ligne peuvent être indisponibles quelques minutes. Ta progression reste sur ton appareil."],
    en: ["Maintenance in progress 🛠️", "Online accounts may be unavailable for a few minutes. Your progress stays on your device."],
    de: ["Wartungsarbeiten 🛠️", "Online-Konten sind eventuell ein paar Minuten nicht erreichbar. Dein Fortschritt bleibt auf deinem Gerät."],
    es: ["Mantenimiento en curso 🛠️", "Las cuentas en línea pueden no estar disponibles unos minutos. Tu progreso se queda en tu dispositivo."] } },
];
const LIENS_NOTIF = [["", "Aucun bouton"], ["home", "Parcours"], ["defis", "Défis"], ["quetes", "Quêtes"], ["ligue", "Ligue"],
  ["serie", "Série"], ["profil", "Profil"], ["plus", "Tuply Plus"], ["avis", "Donner mon avis"]];
const LANGUES_NOTIF = [["en", "English"], ["de", "Deutsch"], ["es", "Español"]];

async function ongletNotifs() {
  chargement();
  const err = await chargerUsers(false);
  if (err) return erreurOnglet(err);
  const cible = Admin.notifCible;
  $("#adm-corps").innerHTML = `
    <h2 class="h2">Modèles préremplis</h2>
    <div class="adm-puces" id="adm-modeles">${MODELES_NOTIF.map((m, i) => `<button class="adm-puce" data-modele="${i}">${esc(m.nom)}</button>`).join("")}</div>
    <h2 class="h2">Notification</h2>
    <div class="card stack">
      <label class="field"><span>Titre (français)</span><input id="n-titre-fr" maxlength="80" placeholder="Ex. : Nouvelle leçon disponible 🎉"></label>
      <label class="field"><span>Message (français)</span><textarea id="n-msg-fr" rows="3" maxlength="400" placeholder="Le texte de la notification"></textarea></label>
      <details class="adm-trad"><summary class="link">Traductions (facultatif)</summary>
        <p class="mu small">Sans traduction, le texte français est montré à tout le monde. Les modèles sont déjà traduits.</p>
        ${LANGUES_NOTIF.map(([l, nom]) => `
          <label class="field"><span>Titre (${nom})</span><input id="n-titre-${l}" maxlength="80"></label>
          <label class="field"><span>Message (${nom})</span><textarea id="n-msg-${l}" rows="2" maxlength="400"></textarea></label>`).join("")}
      </details>
      <div><b>Destinataires</b></div>
      <div class="modes" id="n-dest">
        <button type="button" data-dest="tous">Tout le monde</button><button type="button" data-dest="android">Appli Android</button>
        <button type="button" data-dest="web">Web et site</button><button type="button" data-dest="un">Un compte</button>
      </div>
      <select id="n-cible" hidden>${[...Admin.users].sort((a, b) => (a.pseudo || "").localeCompare(b.pseudo || "")).map((u) =>
        `<option value="${u.id}"${u.id === cible ? " selected" : ""}>${esc(u.pseudo || u.email || u.id)}</option>`).join("")}</select>
      <label class="adm-champ"><span>Bouton dans l'appli</span><select id="n-lien">${LIENS_NOTIF.map(([v, t]) => `<option value="${v}">${t}</option>`).join("")}</select></label>
      <div><b>Reste visible pendant</b> <span class="mu small">(pour les appareils qui s'ouvrent plus tard)</span></div>
      <div class="modes" id="n-duree"><button type="button" data-h="24">1 jour</button><button type="button" data-h="72">3 jours</button><button type="button" data-h="168">7 jours</button></div>
      <div><b>Aperçu</b></div>
      <div class="bandeau-annonce apercu" id="n-apercu"></div>
      <div class="msg" id="n-retour" hidden></div>
      <button class="btn" id="n-go">Envoyer la notification</button>
      <p class="mu small">Arrivée : tout de suite sur les appareils où Tuply est ouvert (appli ou site), et aussi tout de suite sur les téléphones Android où l'appli est fermée, si les notifications instantanées sont activées (sinon en moins de 15 minutes). Sur le web, une notification du navigateur s'affiche si la personne l'a autorisée.</p>
    </div>
    <h2 class="h2">Déjà envoyées</h2>
    <div class="stack" id="n-historique"><p class="mu">Chargement…</p></div>`;

  let dest = cible ? "un" : "tous", heures = 72;
  const majModes = () => {
    $$("#n-dest button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.dest === dest ? "true" : "false"));
    $$("#n-duree button").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.h === heures ? "true" : "false"));
    $("#n-cible").hidden = dest !== "un";
    const b = $("#n-go");
    b.dataset.confirm = "";
    b.textContent = "Envoyer la notification";
  };
  const apercu = () => {
    const t = $("#n-titre-fr").value.trim(), m = $("#n-msg-fr").value.trim(), l = $("#n-lien").value;
    $("#n-apercu").innerHTML = `<div class="bandeau-in"><div class="bandeau-txt"><b>${esc(t || "Titre")}</b>${m ? `<span>${esc(m)}</span>` : ""}</div>
      <div class="bandeau-actions">${l ? `<span class="btn">Voir</span>` : ""}<span class="icon">✕</span></div></div>`;
  };
  $$("#n-dest button").forEach((b) => (b.onclick = () => { dest = b.dataset.dest; majModes(); }));
  $$("#n-duree button").forEach((b) => (b.onclick = () => { heures = +b.dataset.h; majModes(); }));
  $$("#adm-corps input, #adm-corps textarea, #n-lien").forEach((x) => x.addEventListener("input", apercu));
  $("#n-lien").onchange = apercu;
  $$("[data-modele]").forEach((b) => (b.onclick = () => {
    const m = MODELES_NOTIF[+b.dataset.modele];
    for (const l of ["fr", "en", "de", "es"]) { $("#n-titre-" + l).value = m.t[l][0]; $("#n-msg-" + l).value = m.t[l][1]; }
    $("#n-lien").value = m.lien;
    apercu();
  }));
  $("#n-go").onclick = async (ev) => {
    const b = ev.currentTarget, retour = $("#n-retour");
    const textes = {};
    for (const l of ["fr", "en", "de", "es"]) textes[l] = { titre: $("#n-titre-" + l).value.trim(), message: $("#n-msg-" + l).value.trim() };
    if (!textes.fr.titre) return msgAdmin(retour, "Écris au moins un titre en français.", "ko");
    const qui = dest === "un" ? ($("#n-cible").selectedOptions[0] || {}).textContent : { tous: "tout le monde", android: "l'appli Android", web: "le web et le site" }[dest];
    if (!confirmer(b, `Appuie encore pour envoyer à ${qui}`)) return;
    b.disabled = true;
    const { err } = await rpcAdmin("admin_notif_envoyer", {
      p_textes: textes, p_cible: dest === "un" ? $("#n-cible").value : null,
      p_plateformes: dest === "android" || dest === "web" ? dest : "tous", p_lien: $("#n-lien").value || null, p_heures: heures,
    });
    b.disabled = false;
    b.dataset.confirm = "";
    b.textContent = "Envoyer la notification";
    if (err) return msgAdmin(retour, err, "ko");
    msgAdmin(retour, `Notification envoyée à ${qui}.`);
    Admin.notifCible = null;
    historiqueNotifs();
  };
  majModes();
  apercu();
  historiqueNotifs();
}
async function historiqueNotifs() {
  const box = $("#n-historique");
  if (!box) return;
  const { data, err } = await rpcAdmin("admin_notifs");
  if (err) return (box.innerHTML = `<div class="msg ko">${esc(err)}</div>`);
  const maintenant = new Date();
  box.innerHTML = (data || []).map((n) => {
    const t = (n.textes || {}).fr || {}, active = new Date(n.expire) > maintenant;
    const dest = n.cible ? `pour ${esc(n.cible)}` : { tous: "tout le monde", android: "Android", web: "web et site" }[n.plateformes];
    return `<div class="card adm-notif"><div><b>${esc(t.titre || "")}</b>${t.message ? `<p class="small">${esc(t.message)}</p>` : ""}
      <p class="mu small">${fmtDate(n.cree)} · ${dest} · reçue par ${n.recus} appareil${n.recus > 1 ? "s" : ""}
      · langues : ${Object.keys(n.textes || {}).join(", ")} · ${active ? `active jusqu'au ${fmtDate(n.expire)}` : "terminée"}</p></div>
      ${active ? `<button class="link plain adm-danger" data-retirer="${n.id}">Retirer</button>` : ""}</div>`;
  }).join("") || `<p class="mu">Aucune notification envoyée pour l'instant.</p>`;
  $$("[data-retirer]").forEach((b) => (b.onclick = async () => {
    if (!confirmer(b, "Confirmer le retrait")) return;
    const { err: e } = await rpcAdmin("admin_notif_retirer", { p_id: +b.dataset.retirer });
    if (!e) historiqueNotifs();
  }));
}

/* ---------- Avis ---------- */
const TYPES_AVIS = { bug: "🐞 Bug", idee: "💡 Idée", cours: "📘 Cours", autre: "💬 Autre" };
async function ongletAvis() {
  chargement();
  const { data, err } = await rpcAdmin("admin_avis");
  if (err) return erreurOnglet(err);
  $("#adm-corps").innerHTML = `<p class="mu small">${data.length} avis, les plus récents en haut.</p><div class="stack">${data.map((a) => `
    <div class="card stack adm-avis">
      <div class="adm-avis-tete"><b>${TYPES_AVIS[a.type] || esc(a.type)}</b>${a.note ? `<span class="adm-etoiles">${"★".repeat(a.note)}${"☆".repeat(5 - a.note)}</span>` : ""}</div>
      <p>${esc(a.message)}</p>
      <p class="mu small">${fmtDate(a.cree)} · ${esc(a.pseudo || "sans compte")} · ${esc(a.plateforme || "?")} ${esc(a.version || "")}
        ${a.contact ? ` · <a href="mailto:${esc(a.contact)}">${esc(a.contact)}</a>` : ""}</p>
      <button class="link plain adm-danger" data-suppr-avis="${a.id}">Supprimer</button>
    </div>`).join("") || `<p class="mu">Aucun avis pour l'instant.</p>`}</div>`;
  $$("[data-suppr-avis]").forEach((b) => (b.onclick = async () => {
    if (!confirmer(b, "Appuie encore pour supprimer")) return;
    const { err: e } = await rpcAdmin("admin_avis_supprimer", { p_id: +b.dataset.supprAvis });
    if (!e) b.closest(".adm-avis").remove();
  }));
}

/* ---------- Tuply Plus ---------- */
async function ongletPlus() {
  chargement();
  const { data, err } = await rpcAdmin("admin_plus");
  if (err) return erreurOnglet(err);
  $("#adm-corps").innerHTML = `
    <div class="adm-tuiles">
      <div class="adm-tuile"><b>${data.activations.length}</b><span>activations</span></div>
      <div class="adm-tuile"><b>${data.codes_actifs}</b><span>codes actifs</span></div>
      <div class="adm-tuile"><b>${data.essais_rates_24h}</b><span>codes faux (24 h)</span></div>
    </div>
    <h2 class="h2">Sans Tuply Plus</h2>
    <div class="card stack">
      <label class="adm-champ"><span>Python dans la vraie vie</span><input type="number" id="pl-vv" min="0" max="8" value="${data.vraie_vie_max_jour ?? 2}"><small class="mu">programmes différents par jour (Plus : illimité)</small></label>
      <button class="btn" id="pl-vv-go">Enregistrer</button>
      <div class="msg" id="pl-vv-msg" hidden></div>
    </div>
    <h2 class="h2">Activations de l'accès test</h2>
    <div class="stack">${data.activations.map((a) => `<div class="card"><b>${esc(a.pseudo || "(sans pseudo)")}</b>
      <p class="mu small">${esc(a.email || "")} · ${fmtDate(a.cree)} · ${esc(a.plateforme || "?")} ${esc(a.version || "")}</p></div>`).join("") || `<p class="mu">Aucune activation.</p>`}</div>
    <p class="mu small">Les codes d'accès se gèrent dans Supabase (table plus_codes) : seule leur empreinte est enregistrée.</p>`;
  $("#pl-vv-go").onclick = async () => {
    const { err: e } = await rpcAdmin("admin_pubs_reglages", { p: { vraie_vie_max_jour: Math.round(+$("#pl-vv").value) } });
    msgAdmin($("#pl-vv-msg"), e || "Enregistré.", e ? "ko" : "ok");
  };
}

/* ---------- Pubs maison ---------- */
const PLATEFORMES_PUB = [["tous", "Partout"], ["android", "Android"], ["web", "Web"]];
const dateLocale = (d) => (d ? new Date(new Date(d) - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16) : "");
async function ongletPubs() {
  chargement();
  const { data, err } = await rpcAdmin("admin_pubs");
  if (err) return erreurOnglet(err);
  const R = data.reglages || {};
  const champ = (k, l, min, max, aide) => `<label class="adm-champ"><span>${l}</span><input type="number" data-reg="${k}" min="${min}" max="${max}" value="${R[k]}"><small class="mu">${aide}</small></label>`;
  $("#adm-corps").innerHTML = `
    <h2 class="h2">Réglages</h2>
    <div class="card stack">
      <label class="switch"><span><b>Pubs activées</b><span class="s mu small">Seulement pour les comptes sans Tuply Plus, à la fin d'une leçon.</span></span>
        <input type="checkbox" id="pr-actif" role="switch"${R.actif ? " checked" : ""}></label>
      <div class="adm-reglages">
        ${champ("toutes_les", "Une pub toutes les", 1, 20, "leçons terminées")}
        ${champ("intervalle_min", "Temps minimum entre deux pubs", 0, 1440, "minutes")}
        ${champ("max_jour", "Maximum par jour", 1, 50, "pubs par personne")}
        ${champ("premieres_lecons", "Pas de pub pendant les", 0, 50, "premières leçons")}
        ${champ("passer_apres", "Bouton « Passer » après", 0, 60, "secondes (0 : tout de suite)")}
        ${champ("vie_max_jour", "Vies récupérables avec une pub", 0, 20, "par jour et par personne (0 : désactivé)")}
      </div>
      <label class="switch"><span><b>Son</b><span class="s mu small">Sinon la vidéo démarre sans le son.</span></span>
        <input type="checkbox" id="pr-son" role="switch"${R.son ? " checked" : ""}></label>
      <button class="btn" id="pr-go">Enregistrer les réglages</button>
      <div class="msg" id="pr-msg" hidden></div>
    </div>

    <h2 class="h2">Thème Noël</h2>
    <div class="card stack">
      <label class="adm-champ"><span>Neige, guirlande et Tupi en bonnet, pour tout le monde</span><select id="noel-mode">
        ${[["auto", "Automatique (1er décembre au 6 janvier)"], ["on", "Toujours activé"], ["off", "Désactivé"]].map(([v, t]) => `<option value="${v}"${v === (R.noel_mode || "auto") ? " selected" : ""}>${t}</option>`).join("")}</select></label>
      <button class="btn" id="noel-go">Enregistrer</button>
      <div class="msg" id="noel-msg" hidden></div>
    </div>

    <h2 class="h2">Ajouter une pub</h2>
    <div class="card stack">
      <label class="field"><span>Vidéo (MP4 ou WebM, 50 Mo maximum)</span><input type="file" id="np-fichier" accept="video/mp4,video/webm,video/quicktime"></label>
      <label class="field"><span>Nom de la pub</span><input id="np-titre" maxlength="80"></label>
      <label class="field"><span>Lien du bouton (facultatif)</span><input id="np-lien" type="url" maxlength="300" placeholder="https://…"></label>
      <label class="field"><span>Texte du bouton</span><input id="np-bouton" maxlength="30" placeholder="En savoir plus"></label>
      <p class="mu small">La vidéo est recadrée automatiquement pour remplir l'écran (une vidéo en portrait, 9:16, rend le mieux).</p>
      <button class="btn" id="np-go">Importer et ajouter</button>
      <div class="msg" id="np-msg" hidden></div>
    </div>

    <h2 class="h2">Pubs (${data.pubs.length})</h2>
    <div class="stack">${data.pubs.map((p) => `
      <div class="card adm-pub" data-pub="${p.id}">
        <video src="${esc(p.video)}" muted playsinline preload="metadata"></video>
        <div class="stack">
          <label class="switch"><span><b>${esc(p.titre)}</b><span class="s mu small">${p.vues} vues · ${p.finies} jusqu'au bout · ${p.clics} clics${p.vues ? ` (${Math.round((p.clics / p.vues) * 100)} %)` : ""}</span></span>
            <input type="checkbox" data-champ="actif" role="switch"${p.actif ? " checked" : ""}></label>
          <label class="adm-champ"><span>Nom</span><input data-champ="titre" maxlength="80" value="${esc(p.titre)}"></label>
          <label class="adm-champ"><span>Lien du bouton</span><input data-champ="lien" maxlength="300" value="${esc(p.lien || "")}" placeholder="aucun"></label>
          <label class="adm-champ"><span>Texte du bouton</span><input data-champ="texte_bouton" maxlength="30" value="${esc(p.texte_bouton || "")}" placeholder="En savoir plus"></label>
          <label class="adm-champ"><span>Fréquence (1 à 10, plus haut = plus souvent)</span><input type="number" data-champ="poids" min="1" max="10" value="${p.poids}"></label>
          <label class="adm-champ"><span>Où</span><select data-champ="plateformes">${PLATEFORMES_PUB.map(([v, t]) => `<option value="${v}"${v === p.plateformes ? " selected" : ""}>${t}</option>`).join("")}</select></label>
          <label class="adm-champ"><span>Début (facultatif)</span><input type="datetime-local" data-champ="debut" value="${dateLocale(p.debut)}"></label>
          <label class="adm-champ"><span>Fin (facultatif)</span><input type="datetime-local" data-champ="fin" value="${dateLocale(p.fin)}"></label>
          <div class="adm-puces"><button class="adm-puce" data-pub-go>Enregistrer</button><button class="adm-puce" data-pub-voir>Aperçu plein écran</button>
            <button class="adm-puce" data-pub-zero>Remettre les stats à zéro</button><button class="adm-puce ko" data-pub-suppr>Supprimer</button></div>
          <div class="msg" data-pub-msg hidden></div>
        </div>
      </div>`).join("") || `<p class="mu">Aucune pub.</p>`}</div>`;

  $("#pr-go").onclick = async () => {
    const p = { actif: $("#pr-actif").checked, son: $("#pr-son").checked };
    $$("[data-reg]").forEach((i) => (p[i.dataset.reg] = Math.round(+i.value)));
    const { err: e } = await rpcAdmin("admin_pubs_reglages", { p });
    msgAdmin($("#pr-msg"), e || "Réglages enregistrés. Les appareils les reçoivent dans l'heure (ou à leur prochain lancement).", e ? "ko" : "ok");
  };
  $("#noel-go").onclick = async () => {
    const { err: e } = await rpcAdmin("admin_pubs_reglages", { p: { noel_mode: $("#noel-mode").value } });
    msgAdmin($("#noel-msg"), e || "Enregistré. Les appareils le reçoivent à leur prochain lancement.", e ? "ko" : "ok");
  };
  $("#np-go").onclick = async (ev) => {
    const b = ev.currentTarget, msg = $("#np-msg"), f = $("#np-fichier").files[0];
    if (!f) return msgAdmin(msg, "Choisis d'abord une vidéo.", "ko");
    if (f.size > 50 * 1024 * 1024) return msgAdmin(msg, "Cette vidéo dépasse 50 Mo. Compresse-la avant de l'importer.", "ko");
    const titre = $("#np-titre").value.trim() || f.name.replace(/\.[^.]+$/, "");
    b.disabled = true;
    msgAdmin(msg, "Import en cours…", "info");
    const nom = `${Date.now()}-${f.name.toLowerCase().replace(/[^a-z0-9.]+/g, "-")}`;
    const { error } = await sb.storage.from("pubs").upload(nom, f, { contentType: f.type || "video/mp4", cacheControl: "604800" });
    if (error) { b.disabled = false; return msgAdmin(msg, "L'import a échoué : " + (error.message || error), "ko"); }
    const url = sb.storage.from("pubs").getPublicUrl(nom).data.publicUrl;
    const { err: e } = await rpcAdmin("admin_pub_enregistrer", { p_id: null, p: { titre, video: url, chemin_stockage: nom,
      lien: $("#np-lien").value, texte_bouton: $("#np-bouton").value } });
    b.disabled = false;
    if (e) return msgAdmin(msg, e, "ko");
    ongletPubs();
  };
  $$("[data-pub]").forEach((c) => {
    const id = +c.dataset.pub, msg = c.querySelector("[data-pub-msg]");
    const lire = () => {
      const p = {};
      c.querySelectorAll("[data-champ]").forEach((i) => {
        const k = i.dataset.champ;
        p[k] = i.type === "checkbox" ? i.checked : i.type === "datetime-local" ? (i.value ? new Date(i.value).toISOString() : "") : k === "poids" ? Math.max(1, Math.min(10, +i.value || 1)) : i.value;
      });
      return p;
    };
    const enregistrer = async () => {
      const { err: e } = await rpcAdmin("admin_pub_enregistrer", { p_id: id, p: lire() });
      msgAdmin(msg, e || "Enregistré.", e ? "ko" : "ok");
    };
    c.querySelector("[data-pub-go]").onclick = enregistrer;
    c.querySelector('[data-champ="actif"]').onchange = enregistrer;
    c.querySelector("[data-pub-voir]").onclick = () => {
      const p = lire();
      montrerPub({ id: 0, video: c.querySelector("video").getAttribute("src"), lien: p.lien, texte_bouton: p.texte_bouton },
        { passer_apres: 0, son: $("#pr-son").checked });
    };
    c.querySelector("[data-pub-zero]").onclick = async (ev) => {
      if (!confirmer(ev.currentTarget, "Confirmer ?")) return;
      const { err: e } = await rpcAdmin("admin_pub_remettre_stats", { p_id: id });
      if (!e) ongletPubs();
    };
    c.querySelector("[data-pub-suppr]").onclick = async (ev) => {
      if (!confirmer(ev.currentTarget, "Appuie encore pour supprimer")) return;
      const { data: chemin, err: e } = await rpcAdmin("admin_pub_supprimer", { p_id: id });
      if (e) return msgAdmin(msg, e, "ko");
      if (chemin) await sb.storage.from("pubs").remove([chemin]);
      ongletPubs();
    };
  });
}
