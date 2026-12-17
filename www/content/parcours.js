/*
  Tuply : assemble le parcours à partir des modules (content/m1-....js, etc.).
  Chargé après tous les fichiers de modules et content/avances.js.
*/
// Traduction des cours (anglais, allemand, espagnol), si une autre langue que le français est choisie
if (window.traduireCours) window.traduireCours();

window.TUPLY_PARCOURS = {
  titre: "Bases de Python",
  modules: window.TUPLY_MODULES,
};
window.TUPLY_DEFIS = [
  ...window.TUPLY_MODULES.flatMap((m) => m.defis || []),
  ...(window.TUPLY_AVANCES ? window.TUPLY_AVANCES.modules.flatMap((m) => m.defis || []) : []),
];
