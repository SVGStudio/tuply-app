/*
  Tuply : carte de profil à partager (Profil › Partager ma carte).
  Une image 1080 × 1350 dessinée dans un canvas : Tupi, le pseudo, le niveau, la série, les XP,
  les leçons et les badges. On la partage avec le menu de partage du téléphone (Android : code natif
  TuplyWidgetPlugin.partagerImage) ou du navigateur, sinon on la télécharge.
*/
"use strict";

const niveauDe = (xp) => 1 + Math.floor(Math.sqrt((xp || 0) / 30)); // niveau 2 à 30 XP, 5 à 480 XP, 10 à 2 430 XP…

function imageSvg(svg) {
  return new Promise((ok, ko) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = ko;
    const s = svg.includes("xmlns=") ? svg : svg.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');
    i.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s);
  });
}
function arrondi(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}

async function dessinerCarte() {
  const W = 1080, H = 1350, cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const c = cv.getContext("2d");
  try { await document.fonts.ready; } catch (e) {}
  // Fond violet en dégradé, avec quelques points citron
  const g = c.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, "#6A5CFF"); g.addColorStop(1, "#3A2EC8");
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = "rgba(198,244,50,.18)";
  [[120, 160, 60], [950, 240, 90], [900, 1180, 70], [160, 1120, 40]].forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); });

  // Carte blanche
  arrondi(c, 70, 330, W - 140, 840, 56); c.fillStyle = "#fff"; c.fill();
  // Tupi
  try {
    const t = await imageSvg(window.tupi("joie", ""));
    c.drawImage(t, W / 2 - 230, 40, 460, 430);
  } catch (e) {}
  const pseudo = (window.Compte && Compte.pseudo) || window.tr("Apprenti Pythoniste");
  c.textAlign = "center";
  c.fillStyle = "#14162B";
  c.font = "700 76px 'Space Grotesk', Inter, sans-serif";
  c.fillText(pseudo.slice(0, 22), W / 2, 560);
  c.fillStyle = "#5B4BFF";
  c.font = "700 44px 'Space Grotesk', Inter, sans-serif";
  c.fillText(window.tr(`Niveau ${niveauDe(st.xp)}`), W / 2, 630);

  // Statistiques : 2 × 2
  const stats = [
    ["🔥", serie(), window.tr("jours de série")], ["⚡", st.xp, "XP"],
    ["📘", st.faites.length - st.sautes.length, window.tr("leçons")], ["🏅", st.badges.length, window.tr("badges")],
  ];
  stats.forEach(([ic, n, l], i) => {
    const x = 120 + (i % 2) * 430, y = 690 + Math.floor(i / 2) * 230;
    arrondi(c, x, y, 410, 200, 36); c.fillStyle = "#F4F3FF"; c.fill();
    c.font = "56px sans-serif"; c.textAlign = "left"; c.fillText(ic, x + 34, y + 86);
    c.fillStyle = "#14162B"; c.font = "700 72px 'Space Grotesk', Inter, sans-serif";
    c.fillText(String(n), x + 120, y + 96);
    c.fillStyle = "#5A5F7A"; c.font = "600 34px Inter, sans-serif";
    c.fillText(l, x + 36, y + 160);
  });

  // Pied : Tuply et l'adresse
  c.textAlign = "center";
  c.fillStyle = "#C6F432";
  c.font = "700 64px 'Space Grotesk', Inter, sans-serif";
  c.fillText("Tuply", W / 2, 1300);
  c.font = "500 34px Inter, sans-serif";
  c.fillStyle = "rgba(255,255,255,.85)";
  c.fillText(window.tr("J'apprends Python avec Tuply"), W / 2, 1232);
  return cv;
}

async function partagerCarte() {
  const cv = await dessinerCarte();
  const url = cv.toDataURL("image/png");
  const texte = window.tr("J'apprends Python avec Tuply ! https://svgstudio.github.io/tuply-app/");
  // Aperçu, avec les boutons Partager et Fermer
  const o = document.createElement("div");
  o.className = "carte-apercu";
  o.innerHTML = `<div class="carte-in stack"><img alt="${window.tr("Ma carte de profil Tuply")}" src="${url}">
    <button class="btn" id="carte-go">${window.tr("Partager")}</button><button class="btn alt" id="carte-x">${window.tr("Fermer")}</button></div>`;
  document.body.appendChild(o);
  $("#carte-x").onclick = () => o.remove();
  $("#carte-go").onclick = async () => {
    // Appli Android : menu de partage natif
    if (natif) {
      const W = (Cap.Plugins && Cap.Plugins.TuplyWidget) || (Cap.registerPlugin && Cap.registerPlugin("TuplyWidget"));
      try { await W.partagerImage({ base64: url.split(",")[1], texte }); return; } catch (e) { console.warn("Partage :", e); }
    }
    // Navigateur : partage de fichier si possible, sinon téléchargement
    try {
      const blob = await (await fetch(url)).blob();
      const f = new File([blob], "tuply-profil.png", { type: "image/png" });
      if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], text: texte }); return; }
    } catch (e) { if (e && e.name === "AbortError") return; }
    const a = document.createElement("a");
    a.href = url; a.download = "tuply-profil.png";
    document.body.appendChild(a); a.click(); a.remove();
  };
}
const boutonCarte = $("#p-carte");
if (boutonCarte) boutonCarte.onclick = partagerCarte;
