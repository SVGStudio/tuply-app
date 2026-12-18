/* Module 6 : Dictionnaires et tuples */
TUPLY_MODULES.push({
  titre: "Dictionnaires et tuples",
  sujet: "clés et valeurs, parcours, tuples",
  lecons: [
    /* ------------------------------------------------------------------ */
    {
      id: "dictionnaires",
      titre: "Les dictionnaires",
      duree: 7,
      notions: ["{}"],
      etapes: [
        {
          texte: "Un **dictionnaire** associe des **clés** à des **valeurs**, comme un vrai dictionnaire associe un mot à sa définition.\n\nIl s'écrit entre accolades, avec `clé: valeur` séparés par des virgules.",
          code: py`
            ages = {"Lina": 16, "Tom": 14, "Sam": 17}
            print(ages)`
        },
        {
          texte: "On lit une valeur avec sa clé entre crochets, comme un indice de liste, mais avec la clé à la place du numéro.",
          code: py`
            ages = {"Lina": 16, "Tom": 14}
            print(ages["Tom"])`
        },
        {
          texte: "On **ajoute** ou **modifie** une valeur de la même façon : si la clé existe, la valeur est remplacée, sinon elle est ajoutée.",
          code: py`
            stock = {"pommes": 10}
            stock["pommes"] = 8
            stock["poires"] = 5
            print(stock)`,
          astuce: "Une clé est unique : on ne peut pas avoir deux fois \"pommes\". Les valeurs, elles, peuvent se répéter."
        },
        {
          texte: "Vérifie.",
          quiz: {
            question: "Que va afficher ce code ?",
            code: py`
              d = {"a": 1, "b": 2}
              d["a"] = 5
              print(d["a"] + d["b"])`,
            choix: ["3", "7", "6"],
            bonne: 1,
            explication: "d[\"a\"] est remplacé par 5, puis 5 + 2 = 7.",
            aide: "La deuxième ligne remplace la valeur de la clé \"a\"."
          }
        }
      ],
      retenir: "`d = {clé: valeur}`, `d[clé]` lit la valeur, `d[clé] = v` ajoute ou modifie.",
      exercices: [
        {
          type: "code",
          consigne: "Crée un dictionnaire capitales avec France → Paris et Italie → Rome, puis affiche la capitale de l'Italie.",
          attendu: "Rome",
          tests: py`assert capitales == {"France": "Paris", "Italie": "Rome"}, "capitales doit associer France à Paris et Italie à Rome."`,
          indices: ["capitales = {\"France\": \"Paris\", \"Italie\": \"Rome\"}", "print(capitales[\"Italie\"])"],
          solution: py`
            capitales = {"France": "Paris", "Italie": "Rome"}
            print(capitales["Italie"])`
        },
        {
          type: "trous",
          consigne: "Complète pour ajouter Espagne → Madrid, puis afficher le dictionnaire.",
          code: py`
            capitales = {"France": "Paris"}
            capitales[___] = ___
            print(capitales)`,
          reponses: ["\"Espagne\"", "\"Madrid\""],
          attendu: "{'France': 'Paris', 'Espagne': 'Madrid'}"
        },
        {
          type: "code",
          consigne: "Tom a gagné 3 points : ajoute-les à son score dans le dictionnaire, puis affiche son nouveau score.",
          depart: py`
            scores = {"Lina": 12, "Tom": 9}
          `,
          attendu: "12",
          indices: ["scores[\"Tom\"] += 3 ajoute 3 à la valeur.", "Puis print(scores[\"Tom\"])."],
          solution: py`
            scores = {"Lina": 12, "Tom": 9}
            scores["Tom"] += 3
            print(scores["Tom"])`
        }
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "dico-outils",
      titre: "Chercher sans se tromper",
      duree: 6,
      notions: [".get"],
      etapes: [
        {
          texte: "Demander une clé qui n'existe pas provoque une **KeyError**.",
          code: py`
            prix = {"pain": 1.2}
            print(prix["lait"])`
        },
        {
          texte: "Pour l'éviter, on vérifie d'abord avec `in` : avec un dictionnaire, `in` regarde les **clés**.",
          code: py`
            prix = {"pain": 1.2}
            if "lait" in prix:
                print(prix["lait"])
            else:
                print("Pas de lait")`
        },
        {
          texte: "`.get(clé, défaut)` donne la valeur si la clé existe, sinon la valeur par défaut.",
          code: py`
            prix = {"pain": 1.2}
            print(prix.get("pain", 0))
            print(prix.get("lait", 0))`,
          quiz: {
            question: "Que va afficher ce code ?",
            code: py`
              d = {"x": 3}
              print(d.get("y", 10))`,
            choix: ["3", "10", "Une erreur"],
            bonne: 1,
            explication: "La clé \"y\" n'existe pas : get donne la valeur par défaut, 10.",
            aide: "La clé demandée existe-t-elle dans d ?"
          }
        }
      ],
      retenir: "`clé in d` vérifie qu'une clé existe. `d.get(clé, défaut)` évite les KeyError.",
      exercices: [
        {
          type: "code",
          consigne: "Affiche le prix du produit cherché s'il existe, sinon affiche Introuvable. Utilise in.",
          depart: py`
            prix = {"stylo": 2, "cahier": 4}
            cherche = "gomme"
          `,
          attendu: "Introuvable",
          exige: ["in", "if"],
          indices: ["if cherche in prix:", "Sinon : print(\"Introuvable\")."],
          solution: py`
            prix = {"stylo": 2, "cahier": 4}
            cherche = "gomme"
            if cherche in prix:
                print(prix[cherche])
            else:
                print("Introuvable")`
        },
        {
          type: "trous",
          consigne: "Complète pour afficher 0 si le joueur n'a pas encore de score.",
          code: py`
            scores = {"Ana": 7}
            print(scores.___("Bob", ___))`,
          reponses: ["get", "0"],
          attendu: "0"
        }
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "dico-boucle",
      titre: "Parcourir un dictionnaire",
      duree: 7,
      notions: [".items", ".keys", ".values"],
      etapes: [
        {
          texte: "Une boucle `for` sur un dictionnaire parcourt ses **clés**.",
          code: py`
            ages = {"Lina": 16, "Tom": 14}
            for nom in ages:
                print(nom, "a", ages[nom], "ans")`
        },
        {
          texte: "`.items()` donne les paires (clé, valeur) : on récupère les deux d'un coup dans la boucle.",
          code: py`
            ages = {"Lina": 16, "Tom": 14}
            for nom, age in ages.items():
                print(f"{nom} : {age} ans")`
        },
        {
          texte: "`.values()` donne seulement les valeurs, `.keys()` seulement les clés. Pratique avec `sum` ou `max`.",
          code: py`
            depenses = {"courses": 45, "cinéma": 12, "bus": 8}
            print(sum(depenses.values()))
            print(list(depenses.keys()))`,
          quiz: {
            question: "Combien de tours fait cette boucle ?",
            code: py`
              d = {"a": 1, "b": 2, "c": 3}
              for k, v in d.items():
                  print(k, v)`,
            choix: ["3", "6", "1"],
            bonne: 0,
            explication: "Un tour par paire clé-valeur : 3 paires.",
            aide: "items donne une paire par clé."
          }
        }
      ],
      retenir: "`for k in d:` parcourt les clés, `for k, v in d.items():` les clés et les valeurs.",
      exercices: [
        {
          type: "code",
          consigne: "Affiche chaque fruit et son prix sous la forme fruit : prix €, une ligne par fruit.",
          depart: py`
            prix = {"pomme": 2, "kiwi": 3}
          `,
          attendu: "pomme : 2 €\nkiwi : 3 €",
          exige: ["for", ".items("],
          indices: ["for fruit, p in prix.items():", "print(f\"{fruit} : {p} €\")"],
          solution: py`
            prix = {"pomme": 2, "kiwi": 3}
            for fruit, p in prix.items():
                print(f"{fruit} : {p} €")`
        },
        {
          type: "code",
          consigne: "Affiche le nombre total d'élèves dans toutes les classes.",
          depart: py`
            classes = {"6A": 28, "6B": 25, "6C": 30}
          `,
          attendu: "83",
          exige: [".values("],
          indices: ["classes.values() donne les effectifs.", "print(sum(classes.values()))"],
          solution: py`
            classes = {"6A": 28, "6B": 25, "6C": 30}
            print(sum(classes.values()))`
        },
        {
          type: "code",
          consigne: "Compte combien de fois chaque lettre apparaît dans le mot, dans un dictionnaire, puis affiche-le.",
          depart: py`
            mot = "banane"
            compte = {}
          `,
          attendu: "{'b': 1, 'a': 2, 'n': 2, 'e': 1}",
          exige: ["for"],
          indices: ["Pour chaque lettre : si elle est déjà dans compte, ajoute 1, sinon mets 1.", "compte[c] = compte.get(c, 0) + 1 fait les deux d'un coup."],
          solution: py`
            mot = "banane"
            compte = {}
            for c in mot:
                compte[c] = compte.get(c, 0) + 1
            print(compte)`
        }
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "tuples",
      titre: "Les tuples",
      duree: 6,
      notions: [],
      etapes: [
        {
          texte: "Un **tuple** ressemble à une liste, mais s'écrit entre **parenthèses** et ne peut **pas être modifié**. On l'utilise pour regrouper des valeurs qui vont ensemble, comme des coordonnées.",
          code: py`
            point = (3, 7)
            print(point[0], point[1])`
        },
        {
          texte: "On peut **déballer** un tuple : ranger chacune de ses valeurs dans une variable, en une seule ligne.",
          code: py`
            point = (3, 7)
            x, y = point
            print("x =", x, "et y =", y)`
        },
        {
          texte: "C'est ce qui se passe avec `.items()` : chaque paire est un tuple (clé, valeur), déballé dans la boucle. Une liste de tuples est aussi très pratique.",
          code: py`
            eleves = [("Lina", 15), ("Tom", 12)]
            for nom, note in eleves:
                print(nom, note)`,
          quiz: {
            question: "Que va afficher ce code ?",
            code: py`
              a, b = (10, 20)
              print(b - a)`,
            choix: ["10", "-10", "30"],
            bonne: 0,
            explication: "a reçoit 10 et b reçoit 20 : 20 - 10 = 10.",
            aide: "La première valeur va dans a, la deuxième dans b."
          }
        }
      ],
      retenir: "Un tuple `(a, b)` ne se modifie pas. `x, y = tuple` le déballe dans deux variables.",
      exercices: [
        {
          type: "code",
          consigne: "Déballe le tuple date dans trois variables jour, mois, annee, puis affiche jour/mois/annee sous la forme 14/7/1789.",
          depart: py`
            date = (14, 7, 1789)
          `,
          attendu: "14/7/1789",
          indices: ["jour, mois, annee = date", "print(f\"{jour}/{mois}/{annee}\")"],
          solution: py`
            date = (14, 7, 1789)
            jour, mois, annee = date
            print(f"{jour}/{mois}/{annee}")`
        },
        {
          type: "trous",
          consigne: "Complète pour afficher chaque ville et sa population.",
          code: py`
            villes = [("Paris", 2100000), ("Lyon", 520000)]
            for ___, ___ in villes:
                print(nom, pop)`,
          reponses: ["nom", "pop"],
          attendu: "Paris 2100000\nLyon 520000"
        },
        {
          type: "qcm",
          question: "Que se passe-t-il avec ce code ?",
          code: py`
            t = (1, 2, 3)
            t[0] = 9`,
          choix: ["t devient (9, 2, 3)", "Une erreur : un tuple ne se modifie pas", "t devient (9,)"],
          bonne: 1,
          explication: "Un tuple est fixe : on ne peut pas changer ses éléments. Il faudrait une liste."
        }
      ]
    }
  ],

  defis: [
    {
      id: "d-dico-1", lecon: "dictionnaires", genre: "bug", type: "code",
      consigne: "Corrige le bug : ce code doit afficher 3.",
      depart: py`
        jours = {"lundi": 1, "mardi": 2, "mercredi": 3}
        print(jours[mercredi])`,
      attendu: "3",
      indices: ["La clé est un texte.", "Il faut des guillemets : jours[\"mercredi\"]."],
      solution: py`
        jours = {"lundi": 1, "mardi": 2, "mercredi": 3}
        print(jours["mercredi"])`
    },
    {
      id: "d-dico-2", lecon: "dictionnaires", genre: "predire", type: "qcm",
      question: "Que va afficher ce code ?",
      code: py`
        d = {"a": 1}
        d["b"] = 2
        d["a"] = 3
        print(len(d))`,
      choix: ["2", "3", "1"],
      bonne: 0,
      explication: "Il y a deux clés, a et b. Modifier d[\"a\"] n'ajoute pas de clé."
    },
    {
      id: "d-dico-outils-1", lecon: "dico-outils", genre: "predire", type: "qcm",
      question: "Que va afficher ce code ?",
      code: py`print(2 in {1: "un", 2: "deux"})`,
      choix: ["True", "False", "deux"],
      bonne: 0,
      explication: "in vérifie les clés : 2 est bien une clé."
    },
    {
      id: "d-dico-boucle-1", lecon: "dico-boucle", genre: "bug", type: "code",
      consigne: "Corrige le bug : on veut afficher le total des prix, 15.",
      depart: py`
        prix = {"a": 5, "b": 10}
        print(sum(prix))`,
      attendu: "15",
      indices: ["sum(prix) essaie d'additionner les clés, qui sont des textes.", "Il faut additionner les valeurs : sum(prix.values())."],
      solution: py`
        prix = {"a": 5, "b": 10}
        print(sum(prix.values()))`
    },
    {
      id: "d-tuples-1", lecon: "tuples", genre: "predire", type: "qcm",
      question: "Que va afficher ce code ?",
      code: py`
        a, b = 1, 2
        a, b = b, a
        print(a, b)`,
      choix: ["1 2", "2 1", "2 2"],
      bonne: 1,
      explication: "b, a forme le tuple (2, 1), déballé dans a et b : les deux valeurs sont échangées."
    },
    {
      id: "d-dico-outils-2",
      lecon: "dico-outils",
      genre: "bug",
      type: "code",
      consigne: "Corrige le bug : s'il n'y a pas de poires dans le stock, on veut afficher 0 au lieu d'une erreur.",
      depart: "stock = {\"pommes\": 4}\nprint(stock[\"poires\"])",
      attendu: "0",
      indices: ["Avec les crochets, une clé absente provoque une KeyError.", "get permet de donner une valeur par défaut : stock.get(\"poires\", 0)."],
      solution: "stock = {\"pommes\": 4}\nprint(stock.get(\"poires\", 0))"
    },
    {
      id: "d-dico-boucle-2",
      lecon: "dico-boucle",
      genre: "predire",
      type: "qcm",
      question: "Que va afficher ce code ?",
      code: "ages = {\"Ana\": 12, \"Léo\": 14}\ntotal = 0\nfor nom in ages:\n    total += ages[nom]\nprint(total)",
      choix: ["26", "2", "AnaLéo"],
      bonne: 0,
      explication: "La boucle parcourt les clés. ages[nom] donne chaque âge : 12 + 14 = 26."
    },
    {
      id: "d-tuples-2",
      lecon: "tuples",
      genre: "bug",
      type: "code",
      consigne: "Corrige le bug : on veut afficher 3, la première valeur du point.",
      depart: "point = (3, 7)\nprint(point[1])",
      attendu: "3",
      indices: ["Comme pour les listes, on compte à partir de 0.", "La première valeur est point[0]."],
      solution: "point = (3, 7)\nprint(point[0])"
    }
  ]
});
