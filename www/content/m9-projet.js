/* Module 9 : Mini-projet final, un carnet de notes */
TUPLY_MODULES.push({
  titre: "Mini-projet final",
  sujet: "un carnet de notes, de A à Z",
  lecons: [
    {
      id: "projet-moyenne",
      titre: "Carnet de notes : la moyenne",
      duree: 8,
      notions: [],
      etapes: [
        {
          texte: "Pour finir, tu vas construire un vrai petit programme, étape par étape : un **carnet de notes**. Chaque leçon ajoute une brique.\n\nLes notes de chaque élève sont rangées dans un dictionnaire : le prénom comme clé, la liste des notes comme valeur.",
          code: py`
            carnet = {
                "Lina": [14, 16, 12],
                "Tom": [9, 11, 8],
            }
            print(carnet["Lina"])`
        },
        {
          texte: "Première brique : une fonction qui calcule la moyenne d'une liste de notes, arrondie à 1 chiffre.",
          code: py`
            def moyenne(notes):
                return round(sum(notes) / len(notes), 1)

            print(moyenne([14, 16, 12]))`,
          quiz: {
            question: "Que renvoie moyenne([10, 15]) ?",
            choix: ["12.5", "25", "12"],
            bonne: 0,
            explication: "(10 + 15) / 2 = 12.5.",
            aide: "Somme divisée par le nombre de notes."
          }
        }
      ],
      retenir: "Un gros programme, c'est des petites fonctions simples mises ensemble.",
      exercices: [
        {
          type: "code",
          consigne: "Écris la fonction moyenne(notes), puis affiche la moyenne de chaque élève sous la forme Lina : 14.0",
          depart: py`
            carnet = {"Lina": [14, 16, 12], "Tom": [9, 11, 8]}
          `,
          attendu: "Lina : 14.0\nTom : 9.3",
          exige: ["def", "return", "for"],
          tests: py`assert moyenne([10, 15]) == 12.5, "moyenne([10, 15]) doit renvoyer 12.5."`,
          indices: ["def moyenne(notes): return round(sum(notes) / len(notes), 1)", "for nom, notes in carnet.items(): print(f\"{nom} : {moyenne(notes)}\")"],
          solution: py`
            carnet = {"Lina": [14, 16, 12], "Tom": [9, 11, 8]}

            def moyenne(notes):
                return round(sum(notes) / len(notes), 1)

            for nom, notes in carnet.items():
                print(f"{nom} : {moyenne(notes)}")`
        },
        {
          type: "trous",
          consigne: "Complète pour ajouter la note 18 aux notes de Tom.",
          code: py`
            carnet = {"Tom": [9, 11]}
            carnet["Tom"].___(18)
            print(carnet)`,
          reponses: ["append"],
          attendu: "{'Tom': [9, 11, 18]}"
        }
      ]
    },
    {
      id: "projet-mention",
      titre: "Carnet de notes : la mention",
      duree: 8,
      notions: [],
      etapes: [
        {
          texte: "Deuxième brique : une fonction qui donne la **mention** à partir de la moyenne. On réutilise `if` / `elif` / `else`, dans le bon ordre.",
          code: py`
            def mention(moy):
                if moy >= 16:
                    return "Très bien"
                elif moy >= 14:
                    return "Bien"
                elif moy >= 12:
                    return "Assez bien"
                elif moy >= 10:
                    return "Passable"
                return "Insuffisant"

            print(mention(14.5))
            print(mention(8))`
        },
        {
          texte: "Les deux briques s'emboîtent : la moyenne sert à calculer la mention.",
          code: py`
            def moyenne(notes):
                return round(sum(notes) / len(notes), 1)

            def mention(moy):
                if moy >= 12:
                    return "Assez bien ou mieux"
                return "Peut mieux faire"

            print(mention(moyenne([13, 15])))`,
          quiz: {
            question: "Avec ce code, quelle mention pour 16 ?",
            code: py`
              def mention(m):
                  if m >= 10:
                      return "Passable"
                  elif m >= 16:
                      return "Très bien"`,
            choix: ["Très bien", "Passable", "Aucune"],
            bonne: 1,
            explication: "16 >= 10 est vrai en premier : la fonction renvoie Passable. Il faut tester le plus grand seuil d'abord.",
            aide: "Seule la première condition vraie compte."
          }
        }
      ],
      retenir: "Teste toujours les seuils du plus grand au plus petit.",
      exercices: [
        {
          type: "code",
          consigne: "Écris mention(moy) : 16 et plus → Très bien, 12 et plus → Bien, 10 et plus → Passable, sinon → Insuffisant. Affiche mention(17), mention(13) et mention(4).",
          attendu: "Très bien\nBien\nInsuffisant",
          exige: ["def", "return", "elif"],
          tests: py`
            assert mention(10) == "Passable", "mention(10) doit renvoyer Passable."
            assert mention(16) == "Très bien", "mention(16) doit renvoyer Très bien."`,
          indices: ["Commence par if moy >= 16: return \"Très bien\".", "Puis elif moy >= 12, elif moy >= 10, et un dernier return \"Insuffisant\"."],
          solution: py`
            def mention(moy):
                if moy >= 16:
                    return "Très bien"
                elif moy >= 12:
                    return "Bien"
                elif moy >= 10:
                    return "Passable"
                return "Insuffisant"

            print(mention(17))
            print(mention(13))
            print(mention(4))`
        }
      ]
    },
    {
      id: "projet-bulletin",
      titre: "Carnet de notes : le bulletin",
      duree: 9,
      notions: [],
      etapes: [
        {
          texte: "Troisième brique : un **bulletin** qui assemble tout. Pour chaque élève, on affiche la moyenne et la mention, puis la moyenne de la classe.",
          code: py`
            carnet = {"Lina": [14, 16, 12], "Tom": [9, 11, 8], "Sam": [17, 18, 15]}

            def moyenne(notes):
                return round(sum(notes) / len(notes), 1)

            moyennes = []
            for nom, notes in carnet.items():
                m = moyenne(notes)
                moyennes.append(m)
                print(f"{nom} : {m}")
            print("Classe :", moyenne(moyennes))`
        },
        {
          texte: "On peut aussi chercher le **meilleur élève** : on garde le nom dont la moyenne est la plus haute.",
          code: py`
            carnet = {"Lina": [14, 16], "Tom": [9, 11], "Sam": [17, 18]}
            meilleur = ""
            record = 0
            for nom, notes in carnet.items():
                m = sum(notes) / len(notes)
                if m > record:
                    record = m
                    meilleur = nom
            print("Meilleur :", meilleur)`,
          quiz: {
            question: "Pourquoi record commence-t-il à 0 ?",
            choix: ["Pour que la première moyenne le batte forcément", "Parce que c'est obligatoire", "Pour compter les élèves"],
            bonne: 0,
            explication: "Toute moyenne est au moins 0 : le premier élève devient le meilleur provisoire, puis on compare les suivants.",
            aide: "Que se passe-t-il au premier tour de boucle ?"
          }
        }
      ],
      retenir: "On combine boucles, dictionnaires et fonctions pour produire un résultat complet.",
      exercices: [
        {
          type: "code",
          consigne: "Affiche le nom de l'élève qui a la meilleure moyenne.",
          depart: py`
            carnet = {"Lina": [14, 16, 12], "Tom": [9, 11, 8], "Sam": [17, 18, 15]}
          `,
          attendu: "Sam",
          exige: ["for"],
          indices: ["Garde un record et un nom, et compare chaque moyenne.", "Si sum(notes) / len(notes) > record, mets à jour record et meilleur."],
          solution: py`
            carnet = {"Lina": [14, 16, 12], "Tom": [9, 11, 8], "Sam": [17, 18, 15]}
            meilleur = ""
            record = 0
            for nom, notes in carnet.items():
                m = sum(notes) / len(notes)
                if m > record:
                    record = m
                    meilleur = nom
            print(meilleur)`
        },
        {
          type: "code",
          consigne: "Affiche les élèves qui ont au moins 10 de moyenne, un par ligne.",
          depart: py`
            carnet = {"Lina": [14, 16, 12], "Tom": [9, 11, 8], "Sam": [17, 18, 15]}
          `,
          attendu: "Lina\nSam",
          exige: ["for", "if"],
          indices: ["Parcours carnet.items().", "if sum(notes) / len(notes) >= 10: print(nom)"],
          solution: py`
            carnet = {"Lina": [14, 16, 12], "Tom": [9, 11, 8], "Sam": [17, 18, 15]}
            for nom, notes in carnet.items():
                if sum(notes) / len(notes) >= 10:
                    print(nom)`
        }
      ]
    },
    {
      id: "projet-sauvegarde",
      titre: "Carnet de notes : la sauvegarde",
      duree: 9,
      notions: [],
      etapes: [
        {
          texte: "Dernière brique : **sauvegarder** le carnet dans un fichier pour le retrouver plus tard. Une ligne par élève : le prénom, puis les notes, séparés par des points-virgules.",
          code: py`
            carnet = {"Lina": [14, 16], "Tom": [9, 11]}
            with open("carnet.txt", "w") as f:
                for nom, notes in carnet.items():
                    morceaux = [nom] + [str(n) for n in notes]
                    f.write(";".join(morceaux) + "\n")

            with open("carnet.txt", "r") as f:
                print(f.read())`
        },
        {
          texte: "Et pour **recharger** : on lit chaque ligne, on la découpe avec `split`, et on reconvertit les notes en nombres.",
          code: py`
            with open("carnet.txt", "w") as f:
                f.write("Lina;14;16\nTom;9;11\n")

            carnet = {}
            with open("carnet.txt", "r") as f:
                for ligne in f:
                    morceaux = ligne.strip().split(";")
                    carnet[morceaux[0]] = [int(n) for n in morceaux[1:]]
            print(carnet)`,
          quiz: {
            question: "Pourquoi int(n) au rechargement ?",
            choix: ["Parce qu'un fichier ne contient que du texte", "Pour arrondir les notes", "Pour trier les notes"],
            bonne: 0,
            explication: "Tout ce qu'on lit dans un fichier est du texte : \"14\" doit redevenir le nombre 14 pour calculer.",
            aide: "Quel est le type de ce que renvoie la lecture d'un fichier ?"
          }
        }
      ],
      retenir: "Écrire : transformer en texte. Relire : découper avec split et reconvertir avec int.",
      exercices: [
        {
          type: "code",
          consigne: "Le fichier carnet.txt existe déjà. Recharge-le dans un dictionnaire carnet, puis affiche la moyenne de Tom.",
          depart: py`
            with open("carnet.txt", "w") as f:
                f.write("Lina;14;16\nTom;9;11;13\n")

            carnet = {}
          `,
          attendu: "11.0",
          exige: [".split("],
          tests: py`assert carnet == {"Lina": [14, 16], "Tom": [9, 11, 13]}, "carnet doit contenir toutes les notes, en nombres."`,
          indices: ["Pour chaque ligne : morceaux = ligne.strip().split(\";\").", "carnet[morceaux[0]] = [int(n) for n in morceaux[1:]], puis la moyenne de carnet[\"Tom\"]."],
          solution: py`
            with open("carnet.txt", "w") as f:
                f.write("Lina;14;16\nTom;9;11;13\n")

            carnet = {}
            with open("carnet.txt", "r") as f:
                for ligne in f:
                    morceaux = ligne.strip().split(";")
                    carnet[morceaux[0]] = [int(n) for n in morceaux[1:]]
            notes = carnet["Tom"]
            print(sum(notes) / len(notes))`
        }
      ]
    }
  ],
  defis: [
    {
      id: "d-projet-1", lecon: "projet-sauvegarde", genre: "predire", type: "qcm",
      question: "Que va afficher ce code ?",
      code: py`print("Lina;14;16".split(";")[1:])`,
      choix: ["['14', '16']", "[14, 16]", "['Lina']"],
      bonne: 0,
      explication: "split donne trois textes, et [1:] garde tout sauf le premier. Ce sont encore des textes."
    },
    {
      id: "d-moyenne-1",
      lecon: "projet-moyenne",
      genre: "predire",
      type: "qcm",
      question: "Que va afficher ce code ?",
      code: "notes = [12, 15, 9]\nprint(sum(notes) / len(notes))",
      choix: ["12", "12.0", "36"],
      bonne: 1,
      explication: "36 / 3 = 12.0 : la division / donne toujours un nombre décimal."
    },
    {
      id: "d-moyenne-2",
      lecon: "projet-moyenne",
      genre: "bug",
      type: "code",
      consigne: "Corrige le bug : moyenne doit renvoyer 14.0 pour les notes [12, 16].",
      depart: "def moyenne(notes):\n    return sum(notes) / 3\n\nprint(moyenne([12, 16]))",
      attendu: "14.0",
      indices: ["Il n'y a pas toujours 3 notes.", "Divise par le nombre de notes : len(notes)."],
      solution: "def moyenne(notes):\n    return sum(notes) / len(notes)\n\nprint(moyenne([12, 16]))"
    },
    {
      id: "d-mention-1",
      lecon: "projet-mention",
      genre: "predire",
      type: "qcm",
      question: "Que va afficher ce code ?",
      code: "def mention(moy):\n    if moy >= 16:\n        return \"Très bien\"\n    elif moy >= 12:\n        return \"Bien\"\n    return \"Passable\"\n\nprint(mention(12))",
      choix: ["Très bien", "Bien", "Passable"],
      bonne: 1,
      explication: "12 >= 16 est faux, 12 >= 12 est vrai : la fonction renvoie Bien."
    },
    {
      id: "d-mention-2",
      lecon: "projet-mention",
      genre: "bug",
      type: "code",
      consigne: "Corrige le bug : mention(18) doit renvoyer Très bien.",
      depart: "def mention(moy):\n    if moy >= 12:\n        return \"Bien\"\n    elif moy >= 16:\n        return \"Très bien\"\n    return \"Passable\"\n\nprint(mention(18))",
      attendu: "Très bien",
      indices: ["18 >= 12 est vrai : la fonction s'arrête au premier return.", "Teste d'abord moy >= 16, puis moy >= 12."],
      solution: "def mention(moy):\n    if moy >= 16:\n        return \"Très bien\"\n    elif moy >= 12:\n        return \"Bien\"\n    return \"Passable\"\n\nprint(mention(18))"
    },
    {
      id: "d-bulletin-1",
      lecon: "projet-bulletin",
      genre: "predire",
      type: "qcm",
      question: "Que va afficher ce code ?",
      code: "carnet = {\"Lina\": [14, 16], \"Tom\": [8, 10], \"Sam\": [11, 13]}\nn = 0\nfor nom, notes in carnet.items():\n    if min(notes) >= 10:\n        n += 1\nprint(n)",
      choix: ["1", "2", "3"],
      bonne: 1,
      explication: "Lina (plus petite note 14) et Sam (11) n'ont aucune note sous 10. Tom a un 8."
    },
    {
      id: "d-bulletin-2",
      lecon: "projet-bulletin",
      genre: "bug",
      type: "code",
      consigne: "Corrige le bug : on veut afficher le nom de l'élève qui a la meilleure note, Sam.",
      depart: "carnet = {\"Sam\": 18, \"Lina\": 15, \"Tom\": 9}\nmeilleur = \"\"\nrecord = 0\nfor nom, note in carnet.items():\n    if note > record:\n        meilleur = nom\nprint(meilleur)",
      attendu: "Sam",
      indices: ["record reste à 0 : chaque note le bat.", "Quand on trouve une meilleure note, mets aussi record = note."],
      solution: "carnet = {\"Sam\": 18, \"Lina\": 15, \"Tom\": 9}\nmeilleur = \"\"\nrecord = 0\nfor nom, note in carnet.items():\n    if note > record:\n        meilleur = nom\n        record = note\nprint(meilleur)"
    },
    {
      id: "d-projet-2",
      lecon: "projet-sauvegarde",
      genre: "predire",
      type: "qcm",
      question: "Que va afficher ce code ?",
      code: "ligne = \"Tom;9;11\\n\"\nmorceaux = ligne.strip().split(\";\")\nprint(morceaux[0], len(morceaux))",
      choix: ["Tom 3", "Tom 2", "Tom;9;11 1"],
      bonne: 0,
      explication: "strip enlève le retour à la ligne, split coupe aux points-virgules : [\"Tom\", \"9\", \"11\"]."
    }
  ]
});
