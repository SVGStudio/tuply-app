"use strict";
/* Thème Noël : neige, guirlande, Tupi en tenue de Noël.
   Admin (onglet Pubs › réglages) : noel_mode = auto (1er déc. au 6 janv.), on ou off.
   Paramètres : st.neige === false coupe la neige. */
(function () {
  const periode = () => { const d = new Date(), m = d.getMonth(), j = d.getDate(); return m === 11 || (m === 0 && j <= 6); };
  function noelActif() {
    const c = typeof configPubs === "function" && configPubs();
    const mode = (c && c.reglages && c.reglages.noel_mode) || "auto";
    return mode === "on" || (mode === "auto" && periode());
  }
  let cv = null, raf = 0, flocons = [];
  function neigeOff() {
    cancelAnimationFrame(raf); raf = 0;
    if (cv) { cv.remove(); cv = null; }
  }
  function neigeOn() {
    if (cv) return;
    cv = document.createElement("canvas");
    cv.className = "neige"; cv.setAttribute("aria-hidden", "true");
    document.body.appendChild(cv);
    const ctx = cv.getContext("2d");
    const taille = () => { cv.width = innerWidth; cv.height = innerHeight; };
    taille(); addEventListener("resize", taille);
    const n = Math.min(70, Math.round(innerWidth / 12));
    flocons = Array.from({ length: n }, () => ({ x: Math.random() * innerWidth, y: Math.random() * innerHeight,
      r: 1 + Math.random() * 2.6, v: .3 + Math.random() * .8, o: Math.random() * 6.28 }));
    const pas = () => {
      if (!cv) return;
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.fillStyle = "rgba(255,255,255,.95)"; ctx.strokeStyle = "rgba(120,140,200,.55)"; ctx.lineWidth = 1;
      for (const f of flocons) {
        f.y += f.v; f.o += .01; f.x += Math.sin(f.o) * .4;
        if (f.y > cv.height + 5) { f.y = -5; f.x = Math.random() * cv.width; }
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.28); ctx.fill(); ctx.stroke();
      }
      raf = requestAnimationFrame(pas);
    };
    pas();
  }
  function majNoel() {
    const on = noelActif();
    window.NOEL = on;
    document.body.classList.toggle("noel", on);
    const s = typeof st !== "undefined" ? st : {};
    const reduit = s.animations === false || matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (on && s.neige !== false && !reduit) neigeOn(); else neigeOff();
    const bloc = document.getElementById("neige-bloc");
    if (bloc) bloc.hidden = !on;
  }
  window.noelActif = noelActif;
  window.majNoel = majNoel;
  document.addEventListener("DOMContentLoaded", majNoel);
  if (document.readyState !== "loading") setTimeout(majNoel, 0);
})();
