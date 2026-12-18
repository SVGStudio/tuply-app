/*
  Tuply : « Python dans la vraie vie », des mini-programmes utiles à modifier et lancer.
  Sans Tuply Plus : quelques programmes différents par jour (réglable dans l'admin, onglet Plus).
  Avec Tuply Plus : illimité. Chaque programme s'ouvre dans l'éditeur, sans toucher au terrain de jeu.
*/
"use strict";

const VRAIE_VIE = [
  { id: "argent", ic: "💶", titre: "Mon argent de poche", desc: "Combien de semaines pour m'offrir ce que je veux",
    code: "# Mon argent de poche : combien de semaines pour m'offrir ce que je veux ?\n# Change les valeurs ci-dessous, puis appuie sur Exécuter.\nobjet = \"un jeu vidéo\"\nprix = 60          # en euros\ndeja = 12          # ce que j'ai déjà\npar_semaine = 5    # ce que je mets de côté chaque semaine\n\nreste = prix - deja\nif reste <= 0:\n    print(\"Tu as déjà assez pour\", objet, \"!\")\nelse:\n    semaines = (reste + par_semaine - 1) // par_semaine\n    print(\"Il te manque\", reste, \"euros pour\", objet + \".\")\n    print(\"En mettant\", par_semaine, \"euros par semaine, il te faut\", semaines, \"semaines.\")\n    for s in range(1, semaines + 1):\n        total = min(deja + s * par_semaine, prix)\n        barre = \"#\" * (total * 20 // prix)\n        print(f\"Semaine {s:2} : {total:3} € {barre}\")\n" },
  { id: "tirage", ic: "🎲", titre: "Tirage au sort entre amis", desc: "Qui commence, qui fait la vaisselle…",
    code: "# Tirage au sort entre amis : qui commence ? qui fait la vaisselle ?\nimport random\n\namis = [\"Léa\", \"Noah\", \"Inès\", \"Hugo\", \"Sami\"]\ngagnants = 1      # combien de personnes tirer au sort\n\ntires = random.sample(amis, gagnants)\nprint(\"Roulement de tambour…\")\nfor nom in tires:\n    print(\"🎉\", nom, \"!\")\n\nprint()\nprint(\"Ordre de passage :\")\nordre = amis[:]\nrandom.shuffle(ordre)\nfor i, nom in enumerate(ordre, 1):\n    print(i, \"-\", nom)\n" },
  { id: "pseudo", ic: "🦊", titre: "Générateur de pseudos", desc: "Des pseudos stylés pour tes jeux",
    code: "# Générateur de pseudos : relance pour en avoir d'autres !\nimport random\n\ndebuts = [\"Super\", \"Turbo\", \"Mega\", \"Ninja\", \"Pixel\", \"Cosmo\", \"Hyper\", \"Crazy\"]\nmilieux = [\"Python\", \"Panda\", \"Tigre\", \"Dragon\", \"Renard\", \"Koala\", \"Requin\"]\nnombre_de_pseudos = 5\n\nfor _ in range(nombre_de_pseudos):\n    pseudo = random.choice(debuts) + random.choice(milieux) + str(random.randint(1, 99))\n    print(pseudo)\n" },
  { id: "moyenne", ic: "📒", titre: "Ma moyenne", desc: "Avec les coefficients de chaque matière",
    code: "# Ma moyenne : ajoute tes notes et leurs coefficients\nnotes = [\n    (\"Maths\", 14, 2),\n    (\"Français\", 12, 2),\n    (\"Anglais\", 16, 1),\n    (\"Histoire\", 11, 1),\n]\n\ntotal = 0\ncoefs = 0\nfor matiere, note, coef in notes:\n    total += note * coef\n    coefs += coef\n    print(f\"{matiere:10} {note:5}/20  (coef {coef})\")\n\nmoyenne = total / coefs\nprint()\nprint(\"Moyenne :\", round(moyenne, 2), \"/20\")\nif moyenne >= 16:\n    print(\"Félicitations ! 🏆\")\nelif moyenne >= 14:\n    print(\"Très bien ! 👏\")\nelif moyenne >= 10:\n    print(\"C'est validé 👍\")\nelse:\n    print(\"Courage, tu vas y arriver 💪\")\n" },
  { id: "mdp", ic: "🔐", titre: "Mots de passe solides", desc: "Des mots de passe impossibles à deviner",
    code: "# Générateur de mots de passe solides\nimport random\n\nlongueur = 14\nnombre = 3\nlettres = \"abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ\"\nchiffres = \"23456789\"\nsymboles = \"!?@#%&*+-=\"\n\nfor _ in range(nombre):\n    mdp = [random.choice(lettres), random.choice(chiffres), random.choice(symboles)]\n    tout = lettres + chiffres + symboles\n    while len(mdp) < longueur:\n        mdp.append(random.choice(tout))\n    random.shuffle(mdp)\n    print(\"\".join(mdp))\nprint()\nprint(\"Ne les réutilise jamais sur deux sites différents !\")\n" },
  { id: "anniv", ic: "🎂", titre: "Compte à rebours d'anniversaire", desc: "Dans combien de jours est ton anniversaire",
    code: "# Dans combien de jours est mon anniversaire ?\nfrom datetime import date\n\njour_anniv = 14\nmois_anniv = 7\n\naujourdhui = date.today()\nanniv = date(aujourdhui.year, mois_anniv, jour_anniv)\nif anniv < aujourdhui:\n    anniv = date(aujourdhui.year + 1, mois_anniv, jour_anniv)\nreste = (anniv - aujourdhui).days\n\nif reste == 0:\n    print(\"🎂 Joyeux anniversaire !\")\nelse:\n    print(\"Ton anniversaire est dans\", reste, \"jours.\")\n    print(\"Ça fait environ\", reste // 7, \"semaines.\")\n" },
  { id: "courses", ic: "🛒", titre: "Liste de courses", desc: "Le total et ce qu'il reste du budget",
    code: "# Liste de courses avec le total\ncourses = {\n    \"pain\": 1.20,\n    \"lait\": 0.95,\n    \"pommes\": 2.50,\n    \"chocolat\": 1.80,\n}\nbudget = 10\n\ntotal = 0\nfor article, prix in courses.items():\n    total += prix\n    print(f\"{article:10} {prix:6.2f} €\")\nprint(\"-\" * 18)\nprint(f\"{'Total':10} {total:6.2f} €\")\nif total <= budget:\n    print(\"Il te reste\", round(budget - total, 2), \"€ 🙂\")\nelse:\n    print(\"Ça dépasse ton budget de\", round(total - budget, 2), \"€ 😬\")\n" },
  { id: "temps", ic: "📱", titre: "Mon temps d'écran", desc: "Combien d'heures par an devant un écran",
    code: "# Mon temps d'écran : combien d'heures par an ?\nminutes_par_jour = 150   # temps d'écran moyen par jour\n\npar_semaine = minutes_par_jour * 7 / 60\npar_an = minutes_par_jour * 365 / 60\njours_entiers = par_an / 24\n\nprint(\"Par semaine :\", round(par_semaine, 1), \"heures\")\nprint(\"Par an :\", round(par_an), \"heures\")\nprint(\"Soit\", round(jours_entiers, 1), \"jours entiers devant un écran !\")\nprint()\nprint(\"Avec 5 minutes de Python par jour, tu codes\", round(5 * 365 / 60, 1), \"heures par an 🐍\")\n" }
];

const vvMax = () => {
  const c = typeof configPubs === "function" && configPubs();
  const n = c && c.reglages && c.reglages.vraie_vie_max_jour;
  return Number.isInteger(n) ? n : 2;
};
function vvJour() {
  if (!st.vv || st.vv.date !== jour()) st.vv = { date: jour(), ouverts: [] };
  return st.vv;
}
function vueVraieVie() {
  montrer("vv");
  const J = vvJour(), max = vvMax(), plus = !!st.plusDemo;
  $("#vv-quota").innerHTML = plus ? `<span class="tag-plus">Plus</span> ${window.tr("Programmes illimités")}`
    : window.tr(`Gratuit : encore ${Math.max(0, max - J.ouverts.length)} sur ${max} aujourd'hui.`)
      + ` <button class="link plain" data-go="plus">${window.tr("Illimité avec Tuply Plus")}</button>`;
  $("#vv-liste").innerHTML = VRAIE_VIE.map((p) => {
    const ouvert = plus || J.ouverts.includes(p.id) || J.ouverts.length < max;
    return `<button class="row${ouvert ? "" : " locked"}" data-vv="${p.id}"><span class="dot">${p.ic}</span>
      <span><b>${esc(p.titre)}</b><span class="s">${esc(p.desc)}</span></span>${ouvert ? '<span class="chev">›</span>' : "🔒"}</button>`;
  }).join("");
  $$("#vv-liste [data-vv]").forEach((b) => (b.onclick = () => go({ v: "vvp", id: b.dataset.vv })));
}
function vueProgrammeVV(id) {
  const p = VRAIE_VIE.find((x) => x.id === id);
  if (!p) return go({ v: "vv" }, true);
  const J = vvJour();
  if (!st.plusDemo && !J.ouverts.includes(id)) {
    if (J.ouverts.length >= vvMax()) return go({ v: "plus" }, true);
    J.ouverts.push(id);
    save();
  }
  const cle = "vv:" + id;
  afficherExercice({ type: "code",
    consigne: window.tr(p.titre) + " : " + window.tr("change les valeurs en haut du programme, puis appuie sur Exécuter."),
    depart: (st.vvCode && st.vvCode[cle]) || p.code,
  }, { kicker: "Python dans la vraie vie", etape: [0, 0], libre: true, vv: cle });
}
window.vueVraieVie = vueVraieVie;
window.vueProgrammeVV = vueProgrammeVV;
