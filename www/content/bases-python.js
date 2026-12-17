/*
  Tuply : contenu du parcours « Bases de Python »

  Le parcours est découpé en un fichier par module (content/m1-....js, content/m2-....js, etc.).
  Ce fichier est chargé en premier : il définit l'outil py`...` et les listes à remplir.
  content/parcours.js est chargé en dernier et assemble le tout.

  Hiérarchie : parcours → modules → leçons → étapes, puis exercices.

  Un module :
    titre, sujet  titre et sous-titre affichés dans le parcours
    lecons        liste des leçons
    defis         défis de l'onglet Défis, débloqués leçon par leçon (voir plus bas)

  Une leçon :
    id          identifiant unique, sans espace (ex. "boucles-for"). Ne le change plus une fois publié :
                il sert à retenir la progression.
    titre       titre affiché
    duree       durée estimée en minutes
    notions     notions de Python vues dans cette leçon. Un exercice ne doit utiliser que des notions
                déjà vues (le script de vérification le contrôle). Noms possibles : mots-clés ("if", "for"),
                fonctions ("print", "len"), méthodes (".append"), opérateurs ("//", "+=", "=="),
                et "f-string", "[]" (liste), "[i]" (indice), "slice" ([a:b]), "{}" (dictionnaire),
                "comprehension".
    etapes      les étapes de la leçon, montrées une par une. Une étape peut avoir :
                  texte   l'explication (`code` en ligne et **gras** possibles)
                  code    un exemple de code, exécuté pour montrer son « Résultat »
                  sortie  false pour ne pas exécuter l'exemple
                  astuce  un conseil, dans un encadré
                  quiz    une petite question pour vérifier (même champs qu'un QCM, plus « aide »
                          affichée en cas d'erreur). Il faut la bonne réponse pour continuer.
    retenir     la phrase « À retenir », montrée à la dernière étape
    exercices   liste d'exercices (voir ci-dessous)

  Un exercice de code (type: "code") :
    consigne    ce que l'élève doit faire
    depart      code déjà écrit dans l'éditeur (facultatif)
    attendu     texte exact que le programme doit afficher (facultatif)
    tests       code Python lancé après celui de l'élève, avec des assert (facultatif)
    exige       mots qui doivent apparaître dans le code, ex. ["for"] (facultatif)
    interdit    mots qui ne doivent pas apparaître, ex. ["max("] (facultatif)
    indices     deux indices, du plus vague au plus précis
    solution    une solution correcte, montrée en dernier recours

  Un QCM (type: "qcm") :
    question    la question (un bout de code peut aller dans « code »)
    choix       liste des réponses possibles
    bonne       numéro de la bonne réponse, en comptant à partir de 0
    explication affichée après la bonne réponse

  Un code à trous (type: "trous") :
    consigne    ce que l'élève doit faire
    code        le code, avec ___ à la place de chaque trou
    reponses    pour chaque trou, la réponse (ou une liste de réponses acceptées)
    attendu     facultatif : si l'élève écrit autre chose, on exécute son code et on accepte
                s'il affiche ce texte
    indices, explication  facultatifs

  Des lignes à remettre dans l'ordre (type: "ordre") :
    consigne    ce que l'élève doit faire
    lignes      les lignes dans le BON ordre (l'appli les mélange), avec leur indentation
    attendu     facultatif : un autre ordre est accepté s'il affiche ce texte
    indices, explication  facultatifs

  Un défi (dans « defis » d'un module) : un QCM ou un exercice de code, avec en plus
    id          identifiant unique (sert à retenir les défis réussis)
    lecon       id de la leçon qui le débloque
    genre       "predire" (prédire ce qu'affiche un code) ou "bug" (corriger un programme)
*/

/* Retire le décalage commun d'un bloc de code (les \n et \t restent tels quels pour Python). */
function py(parts, ...vals) {
  const s = String.raw(parts, ...vals).replace(/^\n/, "").replace(/\s+$/, "");
  const marges = s.split("\n").filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length);
  const m = marges.length ? Math.min(...marges) : 0;
  return s.split("\n").map((l) => l.slice(m)).join("\n");
}

window.TUPLY_MODULES = [];
