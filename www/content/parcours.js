/*
  Tuply : assemble le parcours à partir des modules (content/m1-....js, etc.).
  Chargé après tous les fichiers de modules et content/avances.js.
*/
window.TUPLY_PARCOURS = {
  titre: "Bases de Python",
  modules: window.TUPLY_MODULES,
};
window.TUPLY_DEFIS = [
  ...window.TUPLY_MODULES.flatMap((m) => m.defis || []),
  ...(window.TUPLY_AVANCES ? window.TUPLY_AVANCES.modules.flatMap((m) => m.defis || []) : []),
];
