// Applique le nom défini dans config.js partout sur la page.
(function () {
  var nom = (window.SITE && window.SITE.NOM) || "Tuply";
  document.querySelectorAll("[data-nom]").forEach(function (el) { el.textContent = nom; });
  document.title = document.title.replace(/^[^:]+/, nom + " ");
  var a = document.getElementById("annee");
  if (a) a.textContent = new Date().getFullYear();
})();
