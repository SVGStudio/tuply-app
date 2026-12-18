/*
  Tuply : pubs maison pour les comptes sans Tuply Plus.

  Une vidéo en plein écran à la fin d'une leçon, pas à chaque fois : les règles (une pub toutes les
  N leçons, temps minimum entre deux pubs, maximum par jour, pas de pub pendant les premières leçons,
  délai avant « Passer ») et les vidéos se règlent dans le tableau de bord admin (onglet Pubs).
  Pas de régie ni de traceur : les vidéos viennent de l'appli ou de notre stockage Supabase,
  et on compte seulement les vues, les vues jusqu'au bout et les clics, sans savoir qui a vu quoi.
*/
"use strict";

const PUBS = { cle: "tuply.pubsConfig", config: null };

function configPubs() {
  if (PUBS.config) return PUBS.config;
  try { PUBS.config = JSON.parse(localStorage.getItem(PUBS.cle)); } catch (e) {}
  return PUBS.config;
}
async function chargerPubs() {
  if (!sb) return;
  try {
    const { data, error } = await sb.rpc("pubs_config", { p_plateforme: natif ? "android" : "web" });
    if (error || !data) return;
    PUBS.config = data;
    localStorage.setItem(PUBS.cle, JSON.stringify(data));
  } catch (e) { /* hors ligne : on garde la dernière config */ }
}
const statPub = (id, quoi) => { if (sb) sb.rpc("pub_stat", { p_id: id, p_quoi: quoi }).then(() => {}, () => {}); };

// Choix au hasard, en tenant compte du poids de chaque pub
function choisirPub(liste) {
  const total = liste.reduce((t, p) => t + (p.poids || 1), 0);
  let x = Math.random() * total;
  for (const p of liste) { x -= p.poids || 1; if (x < 0) return p; }
  return liste[0];
}

window.pubFinLecon = (r) => {
  // Une seule décision par fin de leçon (pas de nouvelle pub en revenant sur cet écran)
  if (!r || r.defis || r.pubVue || st.plusDemo) return;
  history.replaceState({ ...history.state, pubVue: 1 }, "", location.hash);
  const c = configPubs();
  const R = c && c.reglages;
  const P_ = st.pubs || (st.pubs = { depuis: 0, derniere: 0, jour: "", nJour: 0 });
  P_.depuis = (P_.depuis || 0) + 1;
  const auj = jour();
  if (P_.jour !== auj) { P_.jour = auj; P_.nJour = 0; }
  save();
  if (!R || !R.actif || !c.pubs || !c.pubs.length) return;
  const lecons = st.faites.length - st.sautes.length;
  if (lecons <= R.premieres_lecons) return;
  if (P_.depuis < R.toutes_les) return;
  if (Date.now() - (P_.derniere || 0) < R.intervalle_min * 60000) return;
  if (P_.nJour >= R.max_jour) return;
  setTimeout(() => montrerPub(choisirPub(c.pubs), R), 900);
};

function montrerPub(pub, R) {
  if (!pub || $("#pub")) return;
  const o = document.createElement("div");
  o.id = "pub";
  o.className = "pub";
  o.innerHTML = `<video playsinline autoplay preload="auto"></video>
    <div class="pub-haut"><span class="pub-tag">${window.tr("Publicité")}</span><button class="pub-passer" id="pub-passer" disabled></button></div>
    <div class="pub-bas">
      ${pub.lien ? `<button class="btn" id="pub-lien" data-notr>${esc(pub.texte_bouton || window.tr("En savoir plus"))}</button>` : ""}
      <button class="link plain pub-plus" id="pub-plus">${window.tr("Pas de pub avec Tuply Plus")}</button>
    </div>`;
  document.body.appendChild(o);
  document.body.classList.add("pub-ouverte");
  const v = o.querySelector("video");
  v.muted = !R.son;
  v.src = pub.video;
  const essai = v.play();
  if (essai && essai.catch) essai.catch(() => { v.muted = true; v.play().catch(() => {}); });

  let vue = false, fini = false, reste = R.passer_apres;
  const b = $("#pub-passer");
  const fermer = () => {
    clearInterval(t);
    v.pause();
    o.remove();
    document.body.classList.remove("pub-ouverte");
  };
  const majPasser = () => {
    if (reste > 0 && !fini) { b.textContent = window.tr(`Passer dans ${reste}`); b.disabled = true; }
    else { b.textContent = window.tr("Passer") + " ✕"; b.disabled = false; }
  };
  const t = setInterval(() => { reste--; majPasser(); }, 1000);
  majPasser();
  v.addEventListener("playing", () => {
    if (vue) return;
    vue = true;
    st.pubs.depuis = 0;
    st.pubs.derniere = Date.now();
    st.pubs.nJour = (st.pubs.nJour || 0) + 1;
    save();
    statPub(pub.id, "vue");
  });
  v.addEventListener("ended", () => { fini = true; statPub(pub.id, "finie"); majPasser(); });
  v.addEventListener("error", fermer); // vidéo introuvable ou hors ligne : pas de pub
  b.onclick = fermer;
  $("#pub-plus").onclick = () => { fermer(); go({ v: "plus" }); };
  const l = $("#pub-lien");
  if (l) l.onclick = () => { statPub(pub.id, "clic"); window.open(pub.lien, "_blank", "noopener"); };
}

/* ---------- Démarrage : config chargée au lancement puis toutes les heures ---------- */
if (sb) {
  setTimeout(chargerPubs, 3000);
  setInterval(chargerPubs, 3600000);
}
