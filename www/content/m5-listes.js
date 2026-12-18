/* Module 5 : Listes */
TUPLY_MODULES.push({
  titre: "Listes",
  sujet: "créer, modifier, parcourir, trier, découper",
  lecons: [
    /* ------------------------------------------------------------------ */
    {
      id: "listes",
      titre: "Créer une liste",
      duree: 6,
      notions: ["[]"],
      etapes: [
        {
          texte: "Une **liste** range plusieurs valeurs dans une seule variable. On l'écrit entre **crochets**, avec des virgules entre les éléments.",
          code: py`
            fruits = ["pomme", "kiwi", "mangue"]
            print(fruits)`
        },
        {
          texte: "Comme pour les textes, chaque élément a un **indice** qui commence à 0. `fruits[0]` est le premier, `fruits[-1]` le dernier.",
          code: py`
            fruits = ["pomme", "kiwi", "mangue"]
            print(fruits[0])
            print(fruits[-1])`
        },
        {
          texte: "`len` donne le nombre d'éléments. Une liste peut contenir des nombres, des textes, ou être vide : `[]`.",
          code: py`
            notes = [12, 15, 9, 17]
            print(len(notes))
            vide = []
            print(len(vide))`,
          astuce: "Demander un indice qui n'existe pas (notes[10]) provoque une IndexError."
        },
        {
          texte: "Vérifie.",
          quiz: {
            question: "Que va afficher ce code ?",
            code: py`
              jours = ["lun", "mar", "mer", "jeu"]
              print(jours[2])`,
            choix: ["mar", "mer", "jeu"],
            bonne: 1,
            explication: "Indice 0 : lun, 1 : mar, 2 : mer.",
            aide: "Le premier élément est à l'indice 0."
          }
        }
      ],
      retenir: "`liste = [a, b, c]`, `liste[0]` est le premier élément, `len(liste)` le nombre d'éléments.",
      exercices: [
        {
          type: "code",
          consigne: "Crée une liste couleurs avec rouge, vert et bleu, puis affiche le deuxième élément.",
          attendu: "vert",
          tests: py`assert couleurs == ["rouge", "vert", "bleu"], "couleurs doit contenir rouge, vert et bleu, dans cet ordre."`,
          indices: ["couleurs = [\"rouge\", \"vert\", \"bleu\"]", "Le deuxième élément est à l'indice 1 : print(couleurs[1])."],
          solution: py`
            couleurs = ["rouge", "vert", "bleu"]
            print(couleurs[1])`
        },
        {
          type: "trous",
          consigne: "Complète pour afficher le dernier score de la liste, puis le nombre de scores.",
          code: py`
            scores = [40, 75, 62, 90]
            print(scores[___])
            print(___(scores))`,
          reponses: [["-1", "3"], "len"],
          attendu: "90\n4"
        },
        {
          type: "qcm",
          question: "Que va afficher ce code ?",
          code: py`
            l = [3, 6, 9]
            print(l[0] + l[2])`,
          choix: ["12", "9", "39"],
          bonne: 0,
          explication: "l[0] vaut 3 et l[2] vaut 9 : 3 + 9 = 12."
        }
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "listes-modifier",
      titre: "Modifier une liste",
      duree: 7,
      notions: [".append", ".pop", ".insert", ".remove"],
      etapes: [
        {
          texte: "Contrairement à un texte, une liste peut être **modifiée**. On remplace un élément en rangeant une nouvelle valeur à son indice.",
          code: py`
            courses = ["pain", "lait", "œufs"]
            courses[1] = "beurre"
            print(courses)`
        },
        {
          texte: "`.append(x)` **ajoute** x à la fin. `.insert(i, x)` l'ajoute à l'indice i.",
          code: py`
            courses = ["pain"]
            courses.append("lait")
            courses.insert(0, "café")
            print(courses)`
        },
        {
          texte: "`.remove(x)` **retire** la première valeur x. `.pop()` retire le dernier élément et le donne.",
          code: py`
            file = ["Ana", "Bob", "Cléo"]
            file.remove("Bob")
            print(file)
            dernier = file.pop()
            print(dernier, file)`,
          astuce: "Ces méthodes modifient la liste directement : pas besoin d'écrire liste = liste.append(x)."
        },
        {
          texte: "Vérifie.",
          quiz: {
            question: "Que va afficher ce code ?",
            code: py`
              l = [1, 2]
              l.append(3)
              l.append(4)
              print(len(l))`,
            choix: ["2", "4", "3"],
            bonne: 1,
            explication: "On part de 2 éléments et on en ajoute 2 : il y en a 4.",
            aide: "Chaque append ajoute un élément."
          }
        }
      ],
      retenir: "`liste[i] = x` remplace, `.append(x)` ajoute à la fin, `.remove(x)` retire, `.pop()` enlève le dernier.",
      exercices: [
        {
          type: "code",
          consigne: "Ajoute Lucie à la fin de la liste invites avec .append, puis affiche la liste.",
          depart: py`
            invites = ["Hugo", "Nora"]
          `,
          attendu: "['Hugo', 'Nora', 'Lucie']",
          exige: [".append("],
          indices: ["invites.append(\"Lucie\")", "Puis print(invites)."],
          solution: py`
            invites = ["Hugo", "Nora"]
            invites.append("Lucie")
            print(invites)`
        },
        {
          type: "code",
          consigne: "Remplace la note 8 (à l'indice 2) par 14, puis affiche la liste.",
          depart: py`
            notes = [12, 16, 8, 11]
          `,
          attendu: "[12, 16, 14, 11]",
          exige: ["notes[2]"],
          indices: ["On remplace avec notes[2] = …", "notes[2] = 14 puis print(notes)."],
          solution: py`
            notes = [12, 16, 8, 11]
            notes[2] = 14
            print(notes)`
        },
        {
          type: "trous",
          consigne: "Complète pour retirer « navet » de la liste.",
          code: py`
            legumes = ["carotte", "navet", "poireau"]
            legumes.___("navet")
            print(legumes)`,
          reponses: ["remove"],
          attendu: "['carotte', 'poireau']"
        }
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "listes-boucle",
      titre: "Parcourir une liste",
      duree: 6,
      notions: [],
      etapes: [
        {
          texte: "Une boucle `for` parcourt une liste **élément par élément**. C'est la façon la plus courante de traiter une liste.",
          code: py`
            animaux = ["chat", "chien", "lapin"]
            for animal in animaux:
                print("J'aime le", animal)`
        },
        {
          texte: "On peut accumuler pendant le parcours : une somme, un compte…",
          code: py`
            prix = [4, 12, 7]
            total = 0
            for p in prix:
                total += p
            print("Total :", total)`
        },
        {
          texte: "`in` marche aussi avec une liste : il vérifie si une valeur en fait partie.",
          code: py`
            inscrits = ["Ana", "Bob", "Cléo"]
            print("Bob" in inscrits)
            if "Zoé" not in inscrits:
                print("Zoé n'est pas inscrite")`,
          quiz: {
            question: "Que va afficher ce code ?",
            code: py`
              n = 0
              for x in [5, 0, 8, 0, 2]:
                  if x == 0:
                      n += 1
              print(n)`,
            choix: ["2", "3", "5"],
            bonne: 0,
            explication: "Il y a deux 0 dans la liste.",
            aide: "On compte les éléments égaux à 0."
          }
        }
      ],
      retenir: "`for x in liste:` fait un tour par élément. `x in liste` vérifie si x en fait partie.",
      exercices: [
        {
          type: "code",
          consigne: "Affiche chaque prénom de la liste précédé de Bonjour (une ligne par prénom).",
          depart: py`
            prenoms = ["Ali", "Bea", "Chloé"]
          `,
          attendu: "Bonjour Ali\nBonjour Bea\nBonjour Chloé",
          exige: ["for"],
          indices: ["for p in prenoms:", "Dans la boucle : print(\"Bonjour\", p)."],
          solution: py`
            prenoms = ["Ali", "Bea", "Chloé"]
            for p in prenoms:
                print("Bonjour", p)`
        },
        {
          type: "code",
          consigne: "Compte les notes supérieures ou égales à 10, puis affiche ce nombre.",
          depart: py`
            notes = [8, 14, 10, 6, 17, 9]
          `,
          attendu: "3",
          exige: ["for", "if"],
          indices: ["Prépare n = 0 avant la boucle.", "Dans la boucle : if note >= 10: n += 1. Affiche n à la fin."],
          solution: py`
            notes = [8, 14, 10, 6, 17, 9]
            n = 0
            for note in notes:
                if note >= 10:
                    n += 1
            print(n)`
        },
        {
          type: "ordre",
          consigne: "Remets les lignes dans l'ordre pour afficher Présent si Léa est dans la liste.",
          lignes: ["classe = [\"Tom\", \"Léa\", \"Max\"]", "if \"Léa\" in classe:", "    print(\"Présent\")"]
        }
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "listes-outils",
      titre: "Les outils des listes",
      duree: 7,
      notions: ["sum", "min", "max", "sorted", ".sort"],
      etapes: [
        {
          texte: "Python a des fonctions toutes prêtes pour les listes de nombres : `sum` (la somme), `min` (le plus petit) et `max` (le plus grand).",
          code: py`
            notes = [12, 8, 17, 14]
            print(sum(notes))
            print(min(notes), max(notes))`
        },
        {
          texte: "Pour une **moyenne** : la somme divisée par le nombre d'éléments.",
          code: py`
            notes = [12, 8, 17, 14]
            print(sum(notes) / len(notes))`
        },
        {
          texte: "`sorted(liste)` donne une **nouvelle** liste triée. `liste.sort()` trie la liste elle-même.",
          code: py`
            l = [5, 2, 9, 1]
            print(sorted(l))
            print(l)
            l.sort()
            print(l)`,
          quiz: {
            question: "Que va afficher print(max([3, 11, 7])) ?",
            choix: ["3", "7", "11"],
            bonne: 2,
            explication: "max donne la plus grande valeur : 11.",
            aide: "max cherche le plus grand nombre."
          }
        }
      ],
      retenir: "`sum`, `min`, `max`, `sorted` sur une liste. Moyenne : `sum(l) / len(l)`.",
      exercices: [
        {
          type: "code",
          consigne: "Affiche la moyenne des temps de course, arrondie à 1 chiffre après la virgule.",
          depart: py`
            temps = [12.4, 11.8, 13.1, 12.0]
          `,
          attendu: "12.3",
          exige: ["sum", "len"],
          indices: ["La moyenne, c'est sum(temps) / len(temps).", "print(round(sum(temps) / len(temps), 1))"],
          solution: py`
            temps = [12.4, 11.8, 13.1, 12.0]
            print(round(sum(temps) / len(temps), 1))`
        },
        {
          type: "trous",
          consigne: "Complète pour afficher l'écart entre le plus grand et le plus petit score.",
          code: py`
            scores = [42, 17, 88, 55]
            print(___(scores) - ___(scores))`,
          reponses: ["max", "min"],
          attendu: "71"
        },
        {
          type: "code",
          consigne: "Affiche les prénoms triés par ordre alphabétique.",
          depart: py`
            prenoms = ["Zoé", "Adam", "Mia", "Léo"]
          `,
          attendu: "['Adam', 'Léo', 'Mia', 'Zoé']",
          indices: ["sorted fonctionne aussi avec des textes.", "print(sorted(prenoms))"],
          solution: py`
            prenoms = ["Zoé", "Adam", "Mia", "Léo"]
            print(sorted(prenoms))`
        },
        {
          type: "code",
          consigne: "Sans utiliser max, trouve le plus grand nombre de la liste avec une boucle, puis affiche-le.",
          depart: py`
            nombres = [14, 3, 27, 9, 21]
            plus_grand = nombres[0]
          `,
          attendu: "27",
          exige: ["for"],
          interdit: ["max("],
          indices: ["Parcours la liste et compare chaque nombre à plus_grand.", "if n > plus_grand: plus_grand = n. Affiche plus_grand après la boucle."],
          solution: py`
            nombres = [14, 3, 27, 9, 21]
            plus_grand = nombres[0]
            for n in nombres:
                if n > plus_grand:
                    plus_grand = n
            print(plus_grand)`
        }
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "listes-tranches",
      titre: "Construire et découper une liste",
      duree: 7,
      notions: [],
      etapes: [
        {
          texte: "Souvent, on **construit** une liste dans une boucle : on part d'une liste vide et on y ajoute des éléments avec `.append`.",
          code: py`
            carres = []
            for n in range(1, 6):
                carres.append(n * n)
            print(carres)`
        },
        {
          texte: "Avec un `if`, on peut **filtrer** : ne garder que certains éléments.",
          code: py`
            notes = [8, 14, 10, 6, 17]
            reussies = []
            for note in notes:
                if note >= 10:
                    reussies.append(note)
            print(reussies)`
        },
        {
          texte: "Les **tranches** marchent comme pour les textes : `liste[a:b]` donne les éléments de a inclus à b exclu.",
          code: py`
            podium = ["Or", "Argent", "Bronze", "4e", "5e"]
            print(podium[:3])
            print(podium[3:])`,
          quiz: {
            question: "Que va afficher ce code ?",
            code: py`
              l = []
              for c in "abc":
                  l.append(c.upper())
              print(l)`,
            choix: ["['A', 'B', 'C']", "['abc']", "ABC"],
            bonne: 0,
            explication: "Chaque lettre est mise en majuscule et ajoutée à la liste, une par une.",
            aide: "La boucle ajoute un élément par lettre."
          }
        }
      ],
      retenir: "liste vide + boucle + `.append` = une nouvelle liste. `liste[a:b]` en découpe un morceau.",
      exercices: [
        {
          type: "code",
          consigne: "Construis la liste des multiples de 3 de 3 à 30 avec une boucle et .append, puis affiche-la.",
          attendu: "[3, 6, 9, 12, 15, 18, 21, 24, 27, 30]",
          exige: [".append("],
          indices: ["Commence par multiples = [].", "for n in range(3, 31, 3): multiples.append(n), puis print(multiples)."],
          solution: py`
            multiples = []
            for n in range(3, 31, 3):
                multiples.append(n)
            print(multiples)`
        },
        {
          type: "code",
          consigne: "Garde seulement les mots de plus de 4 lettres dans une nouvelle liste longs, puis affiche-la.",
          depart: py`
            mots = ["chat", "éléphant", "rat", "girafe", "ours"]
          `,
          attendu: "['éléphant', 'girafe']",
          exige: ["for", "if", ".append("],
          indices: ["longs = [] avant la boucle.", "if len(m) > 4: longs.append(m)"],
          solution: py`
            mots = ["chat", "éléphant", "rat", "girafe", "ours"]
            longs = []
            for m in mots:
                if len(m) > 4:
                    longs.append(m)
            print(longs)`
        },
        {
          type: "trous",
          consigne: "Complète pour afficher les 2 derniers éléments : ['jeu', 'ven'].",
          code: py`
            jours = ["lun", "mar", "mer", "jeu", "ven"]
            print(jours[___:])`,
          reponses: [["-2", "3"]],
          attendu: "['jeu', 'ven']"
        }
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "split-join",
      titre: "Des textes aux listes",
      duree: 6,
      notions: [".split", ".join", "list"],
      etapes: [
        {
          texte: "`.split()` **découpe** un texte en liste de mots (là où il y a des espaces). On peut choisir le séparateur : `.split(\",\")`.",
          code: py`
            phrase = "Python est génial"
            print(phrase.split())
            print("rouge,vert,bleu".split(","))`
        },
        {
          texte: "À l'inverse, `séparateur.join(liste)` **colle** les textes d'une liste, avec le séparateur entre chacun.",
          code: py`
            mots = ["un", "deux", "trois"]
            print(" - ".join(mots))
            print("".join(mots))`
        },
        {
          texte: "`list(texte)` transforme un texte en liste de caractères.",
          code: py`print(list("abc"))`,
          quiz: {
            question: "Que donne len(\"a b c d\".split()) ?",
            choix: ["7", "4", "1"],
            bonne: 1,
            explication: "split découpe aux espaces : [\"a\", \"b\", \"c\", \"d\"], soit 4 éléments.",
            aide: "split donne une liste de mots."
          }
        }
      ],
      retenir: "`texte.split()` donne une liste de mots, `\" \".join(liste)` refait un texte.",
      exercices: [
        {
          type: "code",
          consigne: "Affiche le nombre de mots de la phrase.",
          depart: py`
            phrase = "Le petit chat dort sur le canapé"
          `,
          attendu: "7",
          exige: [".split("],
          indices: ["phrase.split() donne la liste des mots.", "print(len(phrase.split()))"],
          solution: py`
            phrase = "Le petit chat dort sur le canapé"
            print(len(phrase.split()))`
        },
        {
          type: "trous",
          consigne: "Complète pour afficher les mots séparés par des tirets : vite-et-bien",
          code: py`
            mots = ["vite", "et", "bien"]
            print("-".___(mots))`,
          reponses: ["join"],
          attendu: "vite-et-bien"
        },
        {
          type: "code",
          consigne: "Les notes sont dans un texte séparé par des points-virgules. Affiche leur somme (convertis chaque morceau en nombre).",
          depart: py`
            texte = "12;15;9"
          `,
          attendu: "36",
          exige: [".split("],
          indices: ["texte.split(\";\") donne [\"12\", \"15\", \"9\"] : ce sont des textes.", "Parcours la liste et ajoute int(morceau) à un total."],
          solution: py`
            texte = "12;15;9"
            total = 0
            for morceau in texte.split(";"):
                total += int(morceau)
            print(total)`
        }
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "comprehensions",
      titre: "Les listes en une ligne",
      duree: 7,
      notions: ["comprehension"],
      etapes: [
        {
          texte: "Construire une liste avec une boucle et `.append` est si courant qu'il existe une écriture courte : la **compréhension de liste**.",
          code: py`
            carres = []
            for n in range(1, 6):
                carres.append(n * n)
            print(carres)

            carres = [n * n for n in range(1, 6)]
            print(carres)`
        },
        {
          texte: "Elle se lit presque comme une phrase : « n × n **pour** chaque n **dans** range(1, 6) ».\n\nOn peut ajouter un `if` à la fin pour filtrer.",
          code: py`
            notes = [8, 14, 10, 6, 17]
            reussies = [n for n in notes if n >= 10]
            print(reussies)`
        },
        {
          texte: "Ça marche aussi avec des textes.",
          code: py`
            mots = ["chat", "chien", "souris"]
            print([m.upper() for m in mots])`,
          quiz: {
            question: "Que donne [x + 1 for x in [1, 2, 3]] ?",
            choix: ["[1, 2, 3]", "[2, 3, 4]", "[1, 2, 3, 1]"],
            bonne: 1,
            explication: "On ajoute 1 à chaque élément.",
            aide: "Pour chaque x de la liste, on met x + 1 dans la nouvelle liste."
          }
        }
      ],
      retenir: "`[expression for x in liste if condition]` construit une nouvelle liste en une ligne.",
      exercices: [
        {
          type: "code",
          consigne: "Avec une compréhension de liste, crée la liste des doubles de nombres, puis affiche-la.",
          depart: py`
            nombres = [3, 7, 10]
          `,
          attendu: "[6, 14, 20]",
          exige: ["for"],
          interdit: [".append("],
          indices: ["La forme est [… for n in nombres].", "doubles = [n * 2 for n in nombres] puis print(doubles)."],
          solution: py`
            nombres = [3, 7, 10]
            doubles = [n * 2 for n in nombres]
            print(doubles)`
        },
        {
          type: "trous",
          consigne: "Complète pour garder seulement les nombres pairs.",
          code: py`
            l = [1, 2, 3, 4, 5, 6]
            pairs = [n for n in l ___ n % 2 == 0]
            print(pairs)`,
          reponses: ["if"],
          attendu: "[2, 4, 6]"
        },
        {
          type: "qcm",
          question: "Que va afficher ce code ?",
          code: py`print([len(m) for m in ["a", "bb", "ccc"]])`,
          choix: ["[1, 2, 3]", "3", "['a', 'bb', 'ccc']"],
          bonne: 0,
          explication: "On met la longueur de chaque mot dans la nouvelle liste."
        }
      ]
    }
  ],

  defis: [
    {
      id: "d-listes-1", lecon: "listes", genre: "bug", type: "code",
      consigne: "Corrige le bug : ce code doit afficher le dernier élément, z.",
      depart: py`
        lettres = ["x", "y", "z"]
        print(lettres[3])`,
      attendu: "z",
      indices: ["Il y a 3 éléments, aux indices 0, 1 et 2.", "Utilise lettres[2] ou lettres[-1]."],
      solution: py`
        lettres = ["x", "y", "z"]
        print(lettres[-1])`
    },
    {
      id: "d-listes-modifier-1", lecon: "listes-modifier", genre: "predire", type: "qcm",
      question: "Que va afficher ce code ?",
      code: py`
        l = [1, 2, 3]
        l.pop()
        l.append(9)
        print(l)`,
      choix: ["[1, 2, 9]", "[1, 2, 3, 9]", "[9, 1, 2]"],
      bonne: 0,
      explication: "pop retire le 3, puis append ajoute 9 à la fin."
    },
    {
      id: "d-listes-boucle-1", lecon: "listes-boucle", genre: "predire", type: "qcm",
      question: "Que va afficher ce code ?",
      code: py`
        total = 0
        for x in [2, 4, 6]:
            total += x
        print(total / 3)`,
      choix: ["4.0", "12", "4"],
      bonne: 0,
      explication: "La somme vaut 12, divisée par 3 : 4.0 (une division donne un nombre à virgule)."
    },
    {
      id: "d-listes-outils-1", lecon: "listes-outils", genre: "predire", type: "qcm",
      question: "Que va afficher ce code ?",
      code: py`
        l = [3, 1, 2]
        sorted(l)
        print(l)`,
      choix: ["[1, 2, 3]", "[3, 1, 2]", "Une erreur"],
      bonne: 1,
      explication: "sorted donne une nouvelle liste triée, mais ne change pas l. Il faudrait l.sort() pour trier l."
    },
    {
      id: "d-listes-tranches-1", lecon: "listes-tranches", genre: "bug", type: "code",
      consigne: "Corrige le bug : la liste carres doit contenir les carrés de 1 à 4 : [1, 4, 9, 16].",
      depart: py`
        carres = []
        for n in range(1, 5):
            carres = n * n
        print(carres)`,
      attendu: "[1, 4, 9, 16]",
      exige: [".append("],
      indices: ["carres = n * n remplace la liste par un nombre.", "Utilise carres.append(n * n)."],
      solution: py`
        carres = []
        for n in range(1, 5):
            carres.append(n * n)
        print(carres)`
    },
    {
      id: "d-split-1", lecon: "split-join", genre: "predire", type: "qcm",
      question: "Que va afficher ce code ?",
      code: py`print("-".join("abc"))`,
      choix: ["a-b-c", "abc", "-abc-"],
      bonne: 0,
      explication: "join parcourt le texte lettre par lettre et met un tiret entre chaque."
    },
    {
      id: "d-comprehensions-1", lecon: "comprehensions", genre: "predire", type: "qcm",
      question: "Combien d'éléments contient cette liste ?",
      code: py`print(len([n for n in range(20) if n % 5 == 0]))`,
      choix: ["4", "5", "20"],
      bonne: 0,
      explication: "0, 5, 10 et 15 : 4 nombres."
    },
    {
      id: "d-listes-2",
      lecon: "listes",
      genre: "predire",
      type: "qcm",
      question: "Que va afficher ce code ?",
      code: "fruits = [\"pomme\", \"kiwi\", \"poire\"]\nprint(fruits[-1])",
      choix: ["pomme", "poire", "kiwi"],
      bonne: 1,
      explication: "L'indice -1 désigne le dernier élément de la liste."
    },
    {
      id: "d-listes-modifier-2",
      lecon: "listes-modifier",
      genre: "bug",
      type: "code",
      consigne: "Corrige le bug : on ajoute 4 à la fin de la liste, il faut afficher [1, 2, 3, 4].",
      depart: "nombres = [1, 2, 3]\nnombres = nombres.append(4)\nprint(nombres)",
      attendu: "[1, 2, 3, 4]",
      indices: ["append modifie la liste directement et ne renvoie rien (None).", "Écris simplement nombres.append(4), sans nombres = devant."],
      solution: "nombres = [1, 2, 3]\nnombres.append(4)\nprint(nombres)"
    },
    {
      id: "d-listes-boucle-2",
      lecon: "listes-boucle",
      genre: "bug",
      type: "code",
      consigne: "Corrige le bug : on veut afficher chaque prénom, un par ligne.",
      depart: "prenoms = [\"Ana\", \"Léo\", \"Max\"]\nfor p in prenoms:\n    print(prenoms)",
      attendu: "Ana\nLéo\nMax",
      indices: ["À chaque tour, l'élément du moment est dans p.", "Affiche p, pas la liste entière."],
      solution: "prenoms = [\"Ana\", \"Léo\", \"Max\"]\nfor p in prenoms:\n    print(p)"
    },
    {
      id: "d-listes-outils-2",
      lecon: "listes-outils",
      genre: "predire",
      type: "qcm",
      question: "Que va afficher ce code ?",
      code: "notes = [12, 8, 15]\nprint(max(notes) - min(notes))",
      choix: ["3", "7", "15"],
      bonne: 1,
      explication: "La plus grande note est 15, la plus petite 8 : 15 − 8 = 7."
    },
    {
      id: "d-listes-tranches-2",
      lecon: "listes-tranches",
      genre: "predire",
      type: "qcm",
      question: "Que va afficher ce code ?",
      code: "l = [10, 20, 30, 40, 50]\nprint(l[1:3])",
      choix: ["[20, 30]", "[10, 20, 30]", "[20, 30, 40]"],
      bonne: 0,
      explication: "On garde les indices 1 et 2 (le 3 est exclu) : 20 et 30."
    },
    {
      id: "d-split-2",
      lecon: "split-join",
      genre: "bug",
      type: "code",
      consigne: "Corrige le bug : on veut la liste des mots : ['le', 'chat', 'dort']",
      depart: "phrase = \"le chat dort\"\nmots = phrase.split(\",\")\nprint(mots)",
      attendu: "['le', 'chat', 'dort']",
      indices: ["Il n'y a aucune virgule dans la phrase : on coupe au mauvais endroit.", "Sans rien entre les parenthèses, split coupe aux espaces : phrase.split()."],
      solution: "phrase = \"le chat dort\"\nmots = phrase.split()\nprint(mots)"
    },
    {
      id: "d-comprehensions-2",
      lecon: "comprehensions",
      genre: "predire",
      type: "qcm",
      question: "Que va afficher ce code ?",
      code: "print([x * 2 for x in [1, 2, 3]])",
      choix: ["[1, 2, 3, 1, 2, 3]", "[2, 4, 6]", "[1, 4, 9]"],
      bonne: 1,
      explication: "On construit une nouvelle liste avec chaque élément multiplié par 2."
    }
  ]
});
