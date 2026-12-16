/*
  Tuply : effets sonores
  Les sons sont fabriqués à la volée avec la Web Audio API : aucun fichier audio à charger,
  et ils marchent hors connexion. Réglage on/off dans Profil > Réglages (st.sons).
*/
window.Sons = (() => {
  let ctx = null;
  const actif = () => (window.sonsActifs ? window.sonsActifs() : true);

  function contexte() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  // Une note : fréquence (Hz), début (s), durée (s), forme d'onde, volume, glissé vers une autre fréquence
  function note(c, f, t0, duree, type = "sine", vol = 0.18, vers = null) {
    const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + t0;
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (vers) o.frequency.exponentialRampToValueAtTime(vers, t + duree);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
    o.connect(g).connect(c.destination);
    o.start(t);
    o.stop(t + duree + 0.05);
  }

  const SONS = {
    // petit clic (choix d'une réponse, touches de l'éditeur)
    tap: (c) => note(c, 880, 0, 0.05, "triangle", 0.07),
    // bonne réponse : deux notes qui montent
    ok: (c) => { note(c, 659, 0, 0.14, "triangle", 0.16); note(c, 988, 0.09, 0.26, "triangle", 0.16); },
    // erreur : note grave qui descend, douce
    ko: (c) => note(c, 220, 0, 0.22, "sine", 0.16, 150),
    // fin de leçon : arpège do mi sol do
    fin: (c) => [523, 659, 784, 1047].forEach((f, i) => note(c, f, i * 0.09, 0.35, "triangle", 0.15)),
    // nouveau badge : scintillement aigu
    badge: (c) => [1319, 1568, 2093, 2637].forEach((f, i) => note(c, f, i * 0.06, 0.22, "sine", 0.1)),
    // série prolongée : souffle qui monte puis carillon
    serie: (c) => { note(c, 300, 0, 0.3, "sawtooth", 0.05, 900); note(c, 1175, 0.25, 0.45, "triangle", 0.14); note(c, 1568, 0.32, 0.5, "sine", 0.1); },
    // gel de série utilisé : son cristallin
    gel: (c) => [2349, 1760, 2637].forEach((f, i) => note(c, f, i * 0.08, 0.3, "sine", 0.08)),
    // objectif du jour atteint
    objectif: (c) => [784, 988, 1175].forEach((f, i) => note(c, f, i * 0.07, 0.25, "square", 0.05)),
  };

  return {
    jouer(nom) {
      if (!actif() || !SONS[nom]) return;
      try { const c = contexte(); if (c) SONS[nom](c); } catch (e) {}
    },
  };
})();
