// Applique le nom défini dans config.js partout sur la page.
(function () {
  var nom = (window.SITE && window.SITE.NOM) || "Tuply";
  document.querySelectorAll("[data-nom]").forEach(function (el) { el.textContent = nom; });
  document.title = document.title.replace(/^Tuply/, nom);
  var a = document.getElementById("annee");
  if (a) a.textContent = new Date().getFullYear();
})();

// Menu : met en couleur l'onglet de la partie affichée à l'écran (page d'accueil).
(function () {
  var liens = [].slice.call(document.querySelectorAll('.nav a[href^="#"]'));
  if (liens.length) {
    var attente = false;
    var maj = function () {
      attente = false;
      var actif = null, haut = -Infinity;
      liens.forEach(function (a) {
        var s = document.getElementById(a.getAttribute("href").slice(1));
        if (!s) return;
        var r = s.getBoundingClientRect(), seuil = innerHeight * 0.4;
        if (r.top <= seuil && r.bottom > seuil && r.top > haut) { haut = r.top; actif = a; }
      });
      liens.forEach(function (a) {
        if (a === actif) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
      });
    };
    addEventListener("scroll", function () {
      if (!attente) { attente = true; requestAnimationFrame(maj); }
    }, { passive: true });
    addEventListener("resize", maj);
    maj();
  }
  // Langues : se referme quand on clique ailleurs ou avec Échap.
  var d = document.querySelector("details.lang-switch");
  if (d) {
    document.addEventListener("click", function (e) { if (!d.contains(e.target)) d.open = false; });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") d.open = false; });
  }
})();
