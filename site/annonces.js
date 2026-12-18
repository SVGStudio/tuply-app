// Annonces de Tuply sur le site : un bandeau pour la dernière annonce envoyée à tout le monde.
// Aucun identifiant n'est envoyé ni gardé ; seul le numéro de l'annonce fermée est retenu,
// pour ne pas la remontrer.
(function () {
  var URL_SB = "https://izoaljhzknwzzogvuuml.supabase.co";
  var CLE = "sb_publishable_b3xpOKAIxZforfunn0FBog_LYnAWsID";
  var FERMEE = "tuply.annonceFermee";
  var lang = (document.documentElement.lang || "fr").slice(0, 2);
  var MOTS = {
    fr: { ouvrir: "Ouvrir l'appli", fermer: "Fermer l'annonce" },
    en: { ouvrir: "Open the app", fermer: "Close the announcement" },
    de: { ouvrir: "App öffnen", fermer: "Ankündigung schließen" },
    es: { ouvrir: "Abrir la app", fermer: "Cerrar el anuncio" },
  };
  var mots = MOTS[lang] || MOTS.fr;
  var racine = /\/(en|de|es)\/[^\/]*$/.test(location.pathname) ? "../" : "";
  function texte(n) {
    var t = n.textes || {};
    return t[lang] && t[lang].titre ? t[lang] : t.fr || null;
  }
  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt) e.textContent = txt;
    return e;
  }
  if (!window.fetch) return;
  fetch(URL_SB + "/rest/v1/rpc/notifs_publiques", {
    method: "POST",
    headers: { "Content-Type": "application/json", apikey: CLE },
    body: "{}",
  })
    .then(function (r) { return r.ok ? r.json() : []; })
    .then(function (liste) {
      var fermee = 0;
      try { fermee = +localStorage.getItem(FERMEE) || 0; } catch (e) {}
      var n = (liste || []).filter(function (x) { return x.id > fermee; })[0];
      var t = n && texte(n);
      if (!t) return;
      var b = el("div", "annonce-site");
      b.setAttribute("role", "status");
      var txt = el("div", "annonce-site-txt");
      txt.appendChild(el("b", "", t.titre));
      if (t.message) txt.appendChild(el("span", "", t.message));
      b.appendChild(txt);
      if (n.lien) {
        var a = el("a", "annonce-site-lien", mots.ouvrir);
        a.href = racine + "app/";
        b.appendChild(a);
      }
      var x = el("button", "annonce-site-x", "✕");
      x.type = "button";
      x.setAttribute("aria-label", mots.fermer);
      x.onclick = function () {
        try { localStorage.setItem(FERMEE, n.id); } catch (e) {}
        b.remove();
      };
      b.appendChild(x);
      document.body.appendChild(b);
    })
    .catch(function () {});
})();
