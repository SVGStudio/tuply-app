/*
  Tuply : Tupi, la mascotte
  Tupi est un petit python violet enroulé en anneau, comme le logo : sa tête est le point du logo.
  tupi(humeur, classe) renvoie son dessin SVG. Humeurs : content, joie, oups, dort, wow.
*/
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

  return (humeur = "content", classe = "") => {
    const h = yeux[humeur] ? humeur : "content";
    return `<svg class="tupi ${classe}" viewBox="0 0 124 116" role="img" aria-label="Tupi, la mascotte de Tuply">
      <path d="${corps}" fill="none" stroke="${VI}" stroke-width="20" stroke-linecap="round"/>
      <path d="${corps}" fill="none" stroke="${LI}" stroke-width="6" stroke-linecap="round" stroke-dasharray="0.1 17" opacity=".95"/>
      <circle cx="88" cy="34" r="23" fill="${VI}"/>
      <path d="M68 44q20 12 40 0" fill="none" stroke="${VI_FONCE}" stroke-width="3" opacity=".35"/>
      <ellipse cx="72" cy="41" rx="4" ry="2.6" fill="${JOUE}" opacity=".8"/><ellipse cx="104" cy="41" rx="4" ry="2.6" fill="${JOUE}" opacity=".8"/>
      <g class="yeux">${yeux[h]}</g>${bouche[h]}${extra[h] || ""}
    </svg>`;
  };
})();
