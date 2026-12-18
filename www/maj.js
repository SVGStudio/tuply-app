/*
  Tuply : mises à jour (Paramètres › Mise à jour).

  - La version de l'appli est dans version.json (code = nombre entier qui augmente à chaque APK, nom = « 1.2 »).
    android/app/build.gradle lit ce même fichier pour le versionCode et le versionName de l'APK.
  - Le site publie https://svgstudio.github.io/tuply-app/version.json : il est fabriqué automatiquement
    à chaque publication à partir de l'APK mis en ligne (site/apk/tuply.apk), donc il dit toujours la vérité.
  - Android : si le site a un code plus grand, le bouton « Mettre à jour » télécharge l'APK et ouvre
    l'installation (plugin natif TuplyMaj, MiseAJourPlugin.java). Android demande toujours de confirmer.
  - Web : l'appli se met à jour en rechargeant la page. On compare la version chargée à celle en ligne.
*/
(function () {
  const SITE = "https://svgstudio.github.io/tuply-app/";
  const C = window.Capacitor;
  const surAndroid = !!(C && C.isNativePlatform && C.isNativePlatform());
  const plugin = () => surAndroid && ((C.Plugins && C.Plugins.TuplyMaj) || (C.registerPlugin && (plugin.p = plugin.p || C.registerPlugin("TuplyMaj"))));
  const t = (s) => (window.tr ? window.tr(s) : s);
  const el = (id) => document.getElementById(id);
  let installee = null;   // { code, nom } de la version qui tourne
  let enLigne = null;     // { code, nom, apk } de la dernière version publiée
  let occupe = false;

  async function lireJson(url) {
    const r = await fetch(url + (url.includes("?") ? "&" : "?") + "t=" + Date.now(), { cache: "no-store" });
    if (!r.ok) throw new Error("HTTP " + r.status);
    return r.json();
  }

  // Version qui tourne : celle de l'APK installé sur Android, sinon celle chargée avec la page
  async function versionInstallee() {
    if (installee) return installee;
    if (surAndroid) {
      try { const v = await plugin().version(); if (v && v.code) return (installee = { code: +v.code, nom: v.nom || String(v.code) }); } catch (e) { /* plugin absent : on lit le fichier */ }
    }
    try { installee = await (await fetch("version.json")).json(); } catch (e) { installee = { code: 0, nom: "?" }; }
    return installee;
  }

  function afficher({ msg, type, bouton, jauge }) {
    const m = el("maj-msg"), b = el("maj-go"), j = el("maj-jauge");
    if (!m) return;
    m.hidden = !msg;
    m.className = "small maj-msg" + (type ? " " + type : "");
    m.textContent = msg || "";
    b.hidden = !bouton;
    if (bouton) b.textContent = t(bouton);
    j.hidden = jauge == null;
    if (jauge != null) j.firstElementChild.style.width = jauge + "%";
  }

  // Nouveautés d'une version (champ notes de version.json, une liste par langue)
  function montrerNotes(v, titre) {
    const box = el("maj-notes");
    if (!box) return;
    const n = v && v.notes, L = (window.TUPLY_I18N && window.TUPLY_I18N.LANG) || "fr";
    const liste = n && (n[L] || n.fr);
    box.hidden = !(liste && liste.length);
    if (box.hidden) return;
    box.innerHTML = "";
    const h = document.createElement("b");
    h.textContent = t(titre).replace("{}", v.nom || "");
    const ul = document.createElement("ul");
    for (const x of liste) { const li = document.createElement("li"); li.textContent = x; ul.appendChild(li); }
    box.append(h, ul);
  }

  async function montrerVersion() {
    const v = await versionInstallee();
    const nom = el("maj-version");
    if (nom) nom.textContent = v.nom + (surAndroid ? "" : " · web");
    const pied = el("version");
    if (pied && v.code) pied.textContent = "Tuply · version " + v.nom;
    if (el("maj-web")) el("maj-web").hidden = surAndroid;
  }

  async function verifier(discret) {
    if (occupe) return;
    occupe = true;
    el("maj-verif").disabled = true;
    if (!discret) afficher({ msg: t("Recherche de mise à jour…") });
    try {
      const v = await versionInstallee();
      let nouvelle = false;
      if (surAndroid) {
        // Android : on compare à l'APK publié sur le site
        enLigne = await lireJson(SITE + "version.json");
        nouvelle = +enLigne.code > v.code;
        if (!enLigne.notes && !nouvelle) try { enLigne.notes = (await (await fetch("version.json")).json()).notes; } catch (e) {}
      } else {
        // Web : chaque publication a un numéro (balise tuply-build) ; s'il a changé, il suffit de recharger
        const meta = document.querySelector('meta[name="tuply-build"]');
        if (meta) {
          const r = await fetch("build.txt?t=" + Date.now(), { cache: "no-store" });
          if (!r.ok) throw new Error("HTTP " + r.status);
          nouvelle = (await r.text()).trim() !== meta.content;
        }
        enLigne = v;
        if (nouvelle) try { enLigne = await lireJson("version.json"); } catch (e) {}
      }
      if (nouvelle) {
        afficher({ msg: t(surAndroid ? "Nouvelle version {} disponible." : "Une nouvelle version de Tuply est en ligne.").replace("{}", enLigne.nom), type: "info",
                   bouton: surAndroid ? "Mettre à jour" : "Recharger" });
        montrerNotes(enLigne, "Nouveautés de la version {}");
      } else {
        afficher({ msg: t("Tuply est à jour."), type: "ok" });
        montrerNotes(surAndroid && enLigne.notes ? enLigne : await versionInstallee(), "Nouveautés de ta version {}");
      }
    } catch (e) {
      afficher({ msg: discret ? "" : t("Impossible de vérifier pour le moment. Vérifie ta connexion internet."), type: "ko" });
    }
    el("maj-verif").disabled = false;
    occupe = false;
  }

  async function mettreAJour() {
    if (!surAndroid) return location.reload();
    if (!enLigne || occupe) return;
    const url = enLigne.apk || SITE + "apk/tuply.apk";
    const P = plugin();
    occupe = true;
    el("maj-go").disabled = el("maj-verif").disabled = true;
    let ecoute = null;
    try {
      ecoute = await P.addListener("progression", (e) => afficher({ msg: t("Téléchargement… {} %").replace("{}", e.pct), jauge: e.pct }));
      afficher({ msg: t("Téléchargement… {} %").replace("{}", 0), jauge: 0 });
      const r = await P.installer({ url });
      if (r && r.etat === "autorisation")
        afficher({ msg: t("Autorise Tuply à installer des applications dans l'écran qui vient de s'ouvrir, puis appuie à nouveau sur Mettre à jour."), type: "info", bouton: "Mettre à jour" });
      else
        afficher({ msg: t("Android va te demander de confirmer l'installation. Ta progression est gardée."), type: "ok", jauge: 100 });
    } catch (e) {
      // Plugin absent ou téléchargement raté : on passe par le navigateur
      afficher({ msg: t("Le téléchargement s'ouvre dans ton navigateur. Ouvre ensuite le fichier pour installer la nouvelle version."), type: "info", bouton: "Mettre à jour" });
      window.open(url, "_blank");
    }
    if (ecoute && ecoute.remove) ecoute.remove();
    el("maj-go").disabled = el("maj-verif").disabled = false;
    occupe = false;
  }

  // Appelé à l'ouverture des Paramètres (app.js, vueParams)
  window.majParams = () => { montrerVersion(); verifier(true); };
  if (el("maj-verif")) {
    el("maj-verif").onclick = () => verifier(false);
    el("maj-go").onclick = mettreAJour;
  }
  montrerVersion();
})();
