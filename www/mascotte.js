/*
  Tuply : Tupi, la mascotte
  Tupi est un petit python violet enroulé en anneau, comme le logo : sa tête est le point du logo.
  tupi(humeur, classe) renvoie son dessin SVG. Humeurs : content, joie, oups, dort, wow.
*/
// Thème Noël, connu dès le départ (noel.js le met ensuite à jour avec la config du serveur)
window.NOEL = (() => {
  let mode = "auto";
  try { mode = JSON.parse(localStorage.getItem("tuply.pubsConfig")).reglages.noel_mode || "auto"; } catch (e) {}
  const d = new Date(), m = d.getMonth();
  return mode === "on" || (mode === "auto" && (m === 11 || (m === 0 && d.getDate() <= 6)));
})();
window.tupi = (() => {
  const VI = "#5B4BFF", VI_FONCE = "#4334E0", LI = "#C6F432", INK = "#14162B", JOUE = "#FF9BB8";

  // Corps : un anneau ouvert en haut (la queue s'arrête juste avant la tête), avec des taches citron
  const R = 34, CX = 52, CY = 70;
  const pt = (deg) => { const a = (deg * Math.PI) / 180; return [CX + R * Math.cos(a), CY + R * Math.sin(a)].map((v) => v.toFixed(1)).join(" "); };
  const corps = `M ${pt(-48)} A ${R} ${R} 0 1 1 ${pt(-100)}`;

  const yeux = {
    content: `<circle cx="80" cy="30" r="7" fill="#fff"/><circle cx="96" cy="30" r="7" fill="#fff"/>
      <circle cx="81.5" cy="31" r="3.6" fill="${INK}"/><circle cx="97.5" cy="31" r="3.6" fill="${INK}"/>
      <circle cx="82.6" cy="29.6" r="1.2" fill="#fff"/><circle cx="98.6" cy="29.6" r="1.2" fill="#fff"/>`,
    joie: `<path d="M74 31q6-7 12 0M90 31q6-7 12 0" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>`,
    oups: `<circle cx="80" cy="31" r="7" fill="#fff"/><circle cx="96" cy="31" r="7" fill="#fff"/>
      <circle cx="80" cy="33" r="3.6" fill="${INK}"/><circle cx="96" cy="33" r="3.6" fill="${INK}"/>
      <path d="M72 23l9-4M104 23l-9-4" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`,
    dort: `<path d="M74 32q6 4 12 0M90 32q6 4 12 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
    wow: `<circle cx="80" cy="29" r="8" fill="#fff"/><circle cx="96" cy="29" r="8" fill="#fff"/>
      <circle cx="80" cy="29" r="4.4" fill="${INK}"/><circle cx="96" cy="29" r="4.4" fill="${INK}"/>
      <circle cx="81.4" cy="27.4" r="1.5" fill="#fff"/><circle cx="97.4" cy="27.4" r="1.5" fill="#fff"/>`,
  };
  const bouche = {
    content: `<path d="M83 42q5 4 10 0" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>`,
    joie: `<path d="M80 40q8 11 16 0z" fill="${INK}"/><path d="M86 46l2 7 2-7" fill="#FF5A7A"/>`,
    oups: `<path d="M82 45q3-3 6 0t6 0" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/>`,
    dort: `<circle cx="88" cy="43" r="2.4" fill="${INK}"/>`,
    wow: `<ellipse cx="88" cy="44" rx="4" ry="5" fill="${INK}"/>`,
  };
  const extra = {
    joie: `<path d="M110 14l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="${LI}"/><path d="M62 10l1.4 3.4 3.4 1.4-3.4 1.4-1.4 3.4-1.4-3.4-3.4-1.4 3.4-1.4z" fill="${LI}"/>`,
    dort: `<text x="104" y="16" font-family="Space Grotesk,sans-serif" font-weight="700" font-size="13" fill="${VI}">z</text>
      <text x="112" y="7" font-family="Space Grotesk,sans-serif" font-weight="700" font-size="9" fill="${VI}">z</text>`,
    wow: `<path d="M112 8v9M112 22v1" stroke="${VI}" stroke-width="3.4" stroke-linecap="round"/>`,
  };

  // Tenues de Tupi (Tuply Plus) : dessinées par-dessus la tête. window.TUPI_TENUE choisit la tenue par défaut.
  const tenues = {
    casquette: `<path d="M65 21a23 17 0 0 1 46 0z" fill="#FF8A3D"/><path d="M98 19h19a3 3 0 0 1 0 6H96z" fill="#E0661B"/>
      <circle cx="88" cy="5.5" r="2.6" fill="#E0661B"/>`,
    lunettes: `<rect x="70" y="23" width="18" height="14" rx="6" fill="${INK}"/><rect x="88.5" y="23" width="18" height="14" rx="6" fill="${INK}"/>
      <path d="M86 27h5" stroke="${INK}" stroke-width="3"/><path d="M74 27l5-2M92 27l5-2" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/>`,
    couronne: `<path d="M71 16l3-13 8 8 6-10 6 10 8-8 3 13z" fill="#FFC531" stroke="#E0A400" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="88" cy="10" r="2.4" fill="#FF5A7A"/><circle cx="78" cy="12" r="1.8" fill="${LI}"/><circle cx="98" cy="12" r="1.8" fill="${LI}"/>`,
    bonnet: `<path d="M67 17Q84-6 114 4l-4 15z" fill="#E63946"/><rect x="64" y="13" width="49" height="9" rx="4.5" fill="#fff"/>
      <circle cx="115" cy="5" r="5.5" fill="#fff"/>`,
    noel: `<path d="M67 17Q84-6 114 4l-4 15z" fill="#E63946"/><rect x="64" y="13" width="49" height="9" rx="4.5" fill="#fff"/>
      <circle cx="115" cy="5" r="5.5" fill="#fff"/><path d="M70 56q18 9 36 0l1 7q-19 9-38 0z" fill="#E63946"/>
      <path d="M98 60l4 13 6-2-3-12z" fill="#C92A36"/><path d="M76 59l2 5M86 61v5M96 60l-1 5" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>`,
    noeud: `<path d="M88 61l-13-7v14zM88 61l13-7v14z" fill="#FF5A7A"/><circle cx="88" cy="61" r="4" fill="#E0365A"/>`,
    casque: `<path d="M63 34a25 25 0 0 1 50 0" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
      <rect x="58" y="28" width="11" height="17" rx="5" fill="${INK}"/><rect x="107" y="28" width="11" height="17" rx="5" fill="${INK}"/>
      <rect x="60.5" y="31" width="6" height="11" rx="3" fill="${LI}"/><rect x="109.5" y="31" width="6" height="11" rx="3" fill="${LI}"/>`,
  };

  return (humeur = "content", classe = "", tenue = window.TUPI_TENUE) => {
    const h = yeux[humeur] ? humeur : "content";
    if (!tenue && window.NOEL) tenue = "noel";
    return `<svg class="tupi ${classe}" viewBox="0 0 124 116" role="img" aria-label="Tupi, la mascotte de Tuply">
      <path d="${corps}" fill="none" stroke="${VI}" stroke-width="20" stroke-linecap="round"/>
      <path d="${corps}" fill="none" stroke="${LI}" stroke-width="6" stroke-linecap="round" stroke-dasharray="0.1 17" opacity=".95"/>
      <circle cx="88" cy="34" r="23" fill="${VI}"/>
      <path d="M68 44q20 12 40 0" fill="none" stroke="${VI_FONCE}" stroke-width="3" opacity=".35"/>
      <ellipse cx="72" cy="41" rx="4" ry="2.6" fill="${JOUE}" opacity=".8"/><ellipse cx="104" cy="41" rx="4" ry="2.6" fill="${JOUE}" opacity=".8"/>
      <g class="yeux">${yeux[h]}</g>${bouche[h]}${extra[h] || ""}${tenues[tenue] || ""}
    </svg>`;
  };
})();
