/* Module 4 : Boucles */
TUPLY_MODULES.push({
  titre: "Boucles",
  sujet: "for, range, compteurs, while, break",
  lecons: [
    /* ------------------------------------------------------------------ */
    {
      id: "range",
      titre: "Répéter avec for",
      duree: 7,
      notions: ["for", "range"],
      etapes: [
        {
          texte: "Pour répéter une action, on utilise une **boucle**. `for i in range(3):` répète les lignes décalées **3 fois**.",
          code: py`
            for i in range(3):
                print("Bonjour !")`
        },
        {
          texte: "À chaque tour, la variable `i` prend une nouvelle valeur : 0, puis 1, puis 2. `range(3)` compte **à partir de 0** et **s'arrête avant 3**.",
          code: py`
            for i in range(3):
                print("Tour numéro", i)`
        },
        {
          texte: "Comme pour `if`, la ligne du `for` finit par deux-points, et ce qui est répété est décalé. Ce qui n'est pas décalé s'exécute une seule fois, après la boucle.",
          code: py`
            for i in range(2):
                print("dans la boucle")
            print("après la boucle")`,
          astuce: "Le nom i est une habitude, mais tu peux choisir un autre nom : for tour in range(3):"
        },
        {
          texte: "Vérifie.",
          quiz: {
            question: "Que va afficher ce code ?",
            code: py`
              for i in range(4):
                  print(i)`,
            choix: ["1 2 3 4 (une ligne chacun)", "0 1 2 3 (une ligne chacun)", "0 1 2 3 4 (une ligne chacun)"],
            bonne: 1,
            explication: "range(4) donne 0, 1, 2, 3 : on commence à 0 et on s'arrête avant 4.",
            aide: "range commence à 0 et s'arrête juste avant le nombre donné."
          }
        }
      ],
      retenir: "`for i in range(n):` répète n fois, avec i qui vaut 0, 1, …, n - 1.",
      exercices: [
        {
          type: "code",
          consigne: "Affiche 5 fois la ligne Je code en Python, avec une boucle for.",
          attendu: "Je code en Python\nJe code en Python\nJe code en Python\nJe code en Python\nJe code en Python",
          exige: ["for", "range"],
          indices: ["for i in range(5): puis, décalé, le print.", "for i in range(5):\n    print(\"Je code en Python\")"],
          solution: py`
            for i in range(5):
                print("Je code en Python")`
        },
        {
          type: "trous",
          consigne: "Complète pour afficher les nombres de 0 à 4.",
          code: py`
            ___ i in range(___):
                print(i)`,
          reponses: ["for", "5"],
          attendu: "0\n1\n2\n3\n4"
        },
        {
          type: "ordre",
          consigne: "Remets les lignes dans l'ordre : on affiche Début, puis trois fois Tic, puis Fin.",
          lignes: ["print(\"Début\")", "for i in range(3):", "    print(\"Tic\")", "print(\"Fin\")"]
        },
        {
          type: "qcm",
          question: "Combien de fois Salut est-il affiché ?",
          code: py`
            for i in range(10):
                print("Salut")`,
          choix: ["9", "10", "11"],
          bonne: 1,
          explication: "range(10) donne 10 valeurs (de 0 à 9) : la boucle fait 10 tours."
        }
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "range-avance",
      titre: "Choisir où compter",
      duree: 6,
      notions: [],
      etapes: [
        {
          texte: "`range(début, fin)` commence à `début` (inclus) et s'arrête avant `fin`.",
          code: py`
            for n in range(1, 6):
                print(n)`
        },
        {
          texte: "`range(début, fin, pas)` avance de `pas` à chaque tour.",
          code: py`
            for n in range(0, 21, 5):
                print(n)`
        },
        {
          texte: "Avec un pas **négatif**, on compte à rebours.",
          code: py`
            for n in range(3, 0, -1):
                print(n)
            print("Décollage !")`,
          quiz: {
            question: "Quels nombres donne range(2, 10, 3) ?",
            choix: ["2, 5, 8", "2, 5, 8, 11", "3, 6, 9"],
            bonne: 0,
            explication: "On part de 2 et on ajoute 3 tant qu'on reste sous 10 : 2, 5, 8.",
            aide: "Pars de 2 et ajoute 3 à chaque fois, sans atteindre 10."
          }
        }
      ],
      retenir: "`range(a, b)` va de a à b - 1. `range(a, b, pas)` avance de pas en pas.",
      exercices: [
        {
          type: "code",
          consigne: "Affiche les nombres de 1 à 10, un par ligne.",
          attendu: "1\n2\n3\n4\n5\n6\n7\n8\n9\n10",
          exige: ["for", "range"],
          indices: ["range(1, 11) va de 1 à 10.", "for n in range(1, 11):\n    print(n)"],
          solution: py`
            for n in range(1, 11):
                print(n)`
        },
        {
          type: "trous",
          consigne: "Complète pour afficher les nombres pairs de 2 à 10 : 2, 4, 6, 8, 10.",
          code: py`
            for n in range(2, 11, ___):
                print(n)`,
          reponses: ["2"],
          attendu: "2\n4\n6\n8\n10"
        },
        {
          type: "code",
          consigne: "Affiche un compte à rebours de 5 à 1, puis Partez !",
          attendu: "5\n4\n3\n2\n1\nPartez !",
          exige: ["range"],
          indices: ["Avec un pas de -1 : range(5, 0, -1).", "Le print(\"Partez !\") va après la boucle, sans décalage."],
          solution: py`
            for n in range(5, 0, -1):
                print(n)
            print("Partez !")`
        }
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "boucles-for",
      titre: "Utiliser le compteur de la boucle",
      duree: 6,
      notions: [],
      etapes: [
        {
          texte: "La variable de la boucle peut servir dans un calcul. Par exemple, pour afficher une table de multiplication.",
          code: py`
            for i in range(1, 6):
                print(f"3 x {i} = {3 * i}")`
        },
        {
          texte: "On peut mettre un `if` **dans** une boucle : il est alors décalé deux fois.",
          code: py`
            for n in range(1, 7):
                if n % 2 == 0:
                    print(n, "est pair")`
        },
        {
          texte: "Et on peut dessiner avec du texte répété.",
          code: py`
            for i in range(1, 5):
                print("*" * i)`,
          quiz: {
            question: "Combien de lignes ce code affiche-t-il ?",
            code: py`
              for n in range(1, 10):
                  if n % 3 == 0:
                      print(n)`,
            choix: ["3", "9", "2"],
            bonne: 0,
            explication: "Parmi 1 à 9, seuls 3, 6 et 9 sont divisibles par 3.",
            aide: "Le print n'est fait que si n % 3 vaut 0."
          }
        }
      ],
      retenir: "Dans la boucle, la variable change à chaque tour : on peut l'utiliser dans des calculs et des conditions.",
      exercices: [
        {
          type: "code",
          consigne: "Affiche la table de 7, de 7 x 1 = 7 jusqu'à 7 x 10 = 70.",
          attendu: "7 x 1 = 7\n7 x 2 = 14\n7 x 3 = 21\n7 x 4 = 28\n7 x 5 = 35\n7 x 6 = 42\n7 x 7 = 49\n7 x 8 = 56\n7 x 9 = 63\n7 x 10 = 70",
          exige: ["for"],
          indices: ["for i in range(1, 11):", "print(f\"7 x {i} = {7 * i}\")"],
          solution: py`
            for i in range(1, 11):
                print(f"7 x {i} = {7 * i}")`
        },
        {
          type: "code",
          consigne: "Affiche les multiples de 5 entre 1 et 30, en utilisant un if et %.",
          attendu: "5\n10\n15\n20\n25\n30",
          exige: ["if", "%"],
          indices: ["Parcours range(1, 31) et teste n % 5 == 0.", "for n in range(1, 31):\n    if n % 5 == 0:\n        print(n)"],
          solution: py`
            for n in range(1, 31):
                if n % 5 == 0:
                    print(n)`
        },
        {
          type: "trous",
          consigne: "Complète pour dessiner un triangle de 4 lignes : #, ##, ###, ####.",
          code: py`
            for i in range(1, ___):
                print("#" * ___)`,
          reponses: ["5", "i"],
          attendu: "#\n##\n###\n####"
        }
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "for-texte",
      titre: "Parcourir un texte",
      duree: 5,
      notions: [],
      etapes: [
        {
          texte: "Une boucle `for` peut parcourir un texte **lettre par lettre** : à chaque tour, la variable contient le caractère suivant.",
          code: py`
            for lettre in "Tuply":
                print(lettre)`
        },
        {
          texte: "Combiné avec un `if`, on peut trier les lettres.",
          code: py`
            for c in "Python 3":
                if c in "aeiouy":
                    print(c, "est une voyelle")`,
          quiz: {
            question: "Combien de tours fait cette boucle ?",
            code: py`
              for c in "Salut !":
                  print(c)`,
            choix: ["5", "6", "7"],
            bonne: 2,
            explication: "S, a, l, u, t, espace et ! : 7 caractères, donc 7 tours.",
            aide: "Les espaces et la ponctuation sont des caractères aussi."
          }
        }
      ],
      retenir: "`for lettre in texte:` fait un tour par caractère du texte.",
      exercices: [
        {
          type: "code",
          consigne: "Affiche chaque lettre du mot en majuscule, une par ligne, avec une boucle.",
          depart: py`
            mot = "code"
          `,
          attendu: "C\nO\nD\nE",
          exige: ["for", ".upper("],
          indices: ["for lettre in mot:", "Dans la boucle : print(lettre.upper())"],
          solution: py`
            mot = "code"
            for lettre in mot:
                print(lettre.upper())`
        },
        {
          type: "trous",
          consigne: "Complète pour afficher seulement les chiffres du texte.",
          code: py`
            texte = "a1b2c3"
            ___ c in texte:
                if c in "0123456789":
                    print(___)`,
          reponses: ["for", "c"],
          attendu: "1\n2\n3"
        }
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "accumuler",
      titre: "Additionner et compter",
      duree: 7,
      notions: [],
      etapes: [
        {
          texte: "Pour additionner des nombres dans une boucle, on prépare une variable à 0 **avant** la boucle, puis on lui ajoute un nombre à chaque tour.",
          code: py`
            total = 0
            for n in range(1, 5):
                total += n
            print(total)`
        },
        {
          texte: "Suivons-la tour par tour : total vaut 0, puis 0 + 1 = 1, puis 1 + 2 = 3, puis 3 + 3 = 6, puis 6 + 4 = 10.\n\nLe `print` est **après** la boucle, non décalé : on affiche seulement le résultat final.",
          code: py`
            total = 0
            for n in range(1, 5):
                total += n
                print("après le tour", n, ": total =", total)`
        },
        {
          texte: "Même idée pour **compter** : on ajoute 1 à un compteur chaque fois que quelque chose arrive.",
          code: py`
            nb_e = 0
            for c in "élève et enseignante":
                if c == "e":
                    nb_e += 1
            print(nb_e)`,
          astuce: "Si tu mets total = 0 dans la boucle, il est remis à zéro à chaque tour : il doit être créé avant."
        },
        {
          texte: "Vérifie.",
          quiz: {
            question: "Que va afficher ce code ?",
            code: py`
              s = 0
              for i in range(3):
                  s += 10
              print(s)`,
            choix: ["10", "30", "0"],
            bonne: 1,
            explication: "Trois tours, et 10 ajoutés à chaque tour : 30.",
            aide: "Compte combien de fois on ajoute 10."
          }
        }
      ],
      retenir: "Une variable créée avant la boucle (total = 0) peut accumuler un résultat tour après tour.",
      exercices: [
        {
          type: "code",
          consigne: "Calcule la somme des nombres de 1 à 100 avec une boucle, puis affiche-la.",
          attendu: "5050",
          exige: ["for", "+="],
          indices: ["Crée total = 0 avant la boucle, puis for n in range(1, 101):", "Dans la boucle total += n, puis print(total) après la boucle."],
          solution: py`
            total = 0
            for n in range(1, 101):
                total += n
            print(total)`
        },
        {
          type: "ordre",
          consigne: "Remets les lignes dans l'ordre pour compter les a dans le mot, puis afficher le résultat (3).",
          lignes: ["compte = 0", "for c in \"ananas\":", "    if c == \"a\":", "        compte += 1", "print(compte)"],
          attendu: "3"
        },
        {
          type: "code",
          consigne: "Corrige le bug : on veut la somme 2 + 4 + 6 + 8 = 20, affichée une seule fois.",
          depart: py`
            for n in range(2, 9, 2):
                somme = 0
                somme += n
            print(somme)`,
          attendu: "20",
          indices: ["somme est remise à 0 à chaque tour.", "Sors somme = 0 de la boucle : mets-le avant le for, sans décalage."],
          solution: py`
            somme = 0
            for n in range(2, 9, 2):
                somme += n
            print(somme)`
        }
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "while",
      titre: "Répéter avec while",
      duree: 7,
      notions: ["while"],
      etapes: [
        {
          texte: "`while` (« tant que ») répète **tant qu'une condition est vraie**. On l'utilise quand on ne sait pas à l'avance combien de tours il faudra.",
          code: py`
            n = 1
            while n < 100:
                n *= 2
            print(n)`
        },
        {
          texte: "Attention : la condition doit finir par devenir fausse. Sinon, la boucle ne s'arrête jamais (on parle de **boucle infinie**).\n\nIci, `argent` diminue à chaque tour : la boucle finit par s'arrêter.",
          code: py`
            argent = 20
            mois = 0
            while argent > 0:
                argent -= 6
                mois += 1
            print("Plus d'argent après", mois, "mois")`
        },
        {
          texte: "Un `for` avec `range` peut toujours s'écrire avec `while`, mais le `for` est plus simple quand on connaît le nombre de tours.",
          code: py`
            i = 0
            while i < 3:
                print(i)
                i += 1`,
          quiz: {
            question: "Que se passe-t-il avec ce code ?",
            code: py`
              x = 5
              while x > 0:
                  print(x)`,
            choix: ["Il affiche 5 4 3 2 1", "Il ne s'arrête jamais", "Il n'affiche rien"],
            bonne: 1,
            explication: "x ne change jamais : x > 0 reste vrai pour toujours. Il manquerait x -= 1 dans la boucle.",
            aide: "Est-ce que x change dans la boucle ?"
          }
        }
      ],
      retenir: "`while condition:` répète tant que la condition est vraie. Vérifie qu'elle finit par devenir fausse.",
      exercices: [
        {
          type: "code",
          consigne: "Une population de 100 lapins double chaque mois. Avec while, compte combien de mois il faut pour dépasser 1000 lapins, et affiche ce nombre.",
          depart: py`
            lapins = 100
            mois = 0
          `,
          attendu: "4",
          exige: ["while"],
          indices: ["while lapins <= 1000: puis, dans la boucle, lapins *= 2 et mois += 1.", "Affiche mois après la boucle."],
          solution: py`
            lapins = 100
            mois = 0
            while lapins <= 1000:
                lapins *= 2
                mois += 1
            print(mois)`
        },
        {
          type: "code",
          consigne: "Corrige la boucle infinie : le programme doit afficher 3, 2, 1.",
          depart: py`
            n = 3
            while n > 0:
                print(n)`,
          attendu: "3\n2\n1",
          indices: ["n ne diminue jamais.", "Ajoute n -= 1 dans la boucle, après le print."],
          solution: py`
            n = 3
            while n > 0:
                print(n)
                n -= 1`
        },
        {
          type: "trous",
          consigne: "Complète pour afficher les puissances de 2 inférieures à 50 : 1, 2, 4, 8, 16, 32.",
          code: py`
            p = 1
            ___ p < 50:
                print(p)
                p ___ 2`,
          reponses: ["while", "*="],
          attendu: "1\n2\n4\n8\n16\n32"
        }
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "break",
      titre: "Sortir ou sauter un tour",
      duree: 6,
      notions: ["break", "continue"],
      etapes: [
        {
          texte: "`break` **arrête** la boucle immédiatement, même si elle n'a pas fini.",
          code: py`
            for n in range(1, 100):
                if n * n > 30:
                    break
                print(n)
            print("Fini")`
        },
        {
          texte: "`continue` **saute** la fin du tour actuel et passe directement au tour suivant.",
          code: py`
            for n in range(1, 6):
                if n == 3:
                    continue
                print(n)`
        },
        {
          texte: "`break` est très utile pour chercher quelque chose : on s'arrête dès qu'on l'a trouvé.",
          code: py`
            for c in "chercher le x dans ce texte":
                if c == "x":
                    print("Trouvé !")
                    break`,
          quiz: {
            question: "Que va afficher ce code ?",
            code: py`
              for i in range(5):
                  if i == 2:
                      break
                  print(i)`,
            choix: ["0 1", "0 1 2", "0 1 3 4"],
            bonne: 0,
            explication: "Au tour où i vaut 2, break arrête tout avant le print : seuls 0 et 1 sont affichés.",
            aide: "break arrête la boucle entière, pas seulement le tour."
          }
        }
      ],
      retenir: "`break` arrête la boucle. `continue` passe au tour suivant.",
      exercices: [
        {
          type: "code",
          consigne: "Affiche les nombres de 1 à 20, mais arrête-toi (avec break) dès que tu tombes sur un multiple de 7. Le 7 ne doit pas être affiché.",
          attendu: "1\n2\n3\n4\n5\n6",
          exige: ["break"],
          indices: ["Dans la boucle, teste if n % 7 == 0: puis break.", "Le print doit venir après le if, pour ne pas afficher le 7."],
          solution: py`
            for n in range(1, 21):
                if n % 7 == 0:
                    break
                print(n)`
        },
        {
          type: "code",
          consigne: "Affiche les nombres de 1 à 10 sauf les multiples de 3, en utilisant continue.",
          attendu: "1\n2\n4\n5\n7\n8\n10",
          exige: ["continue"],
          indices: ["if n % 3 == 0: puis continue.", "Le print vient après, dans la boucle."],
          solution: py`
            for n in range(1, 11):
                if n % 3 == 0:
                    continue
                print(n)`
        },
        {
          type: "qcm",
          question: "Que va afficher ce code ?",
          code: py`
            for c in "abc":
                if c == "b":
                    continue
                print(c)`,
          choix: ["a c", "a", "a b c"],
          bonne: 0,
          explication: "Pour b, continue saute le print. a et c sont affichés."
        }
      ]
    }
  ],

  defis: [
    {
      id: "d-range-1", lecon: "range", genre: "predire", type: "qcm",
      question: "Combien de lignes ce code affiche-t-il ?",
      code: py`
        for i in range(3):
            print("A")
            print("B")`,
      choix: ["3", "5", "6"],
      bonne: 2,
      explication: "Les deux print sont dans la boucle : 2 lignes par tour, 3 tours, 6 lignes."
    },
    {
      id: "d-range-2", lecon: "range", genre: "bug", type: "code",
      consigne: "Corrige le bug : on veut afficher Hourra ! 3 fois, puis Fin une seule fois.",
      depart: py`
        for i in range(3):
            print("Hourra !")
            print("Fin")`,
      attendu: "Hourra !\nHourra !\nHourra !\nFin",
      indices: ["print(\"Fin\") est décalé : il fait partie de la boucle.", "Retire le décalage de print(\"Fin\")."],
      solution: py`
        for i in range(3):
            print("Hourra !")
        print("Fin")`
    },
    {
      id: "d-range-avance-1", lecon: "range-avance", genre: "predire", type: "qcm",
      question: "Quel est le dernier nombre affiché ?",
      code: py`
        for n in range(10, 0, -3):
            print(n)`,
      choix: ["1", "0", "4"],
      bonne: 0,
      explication: "10, 7, 4, 1 : le suivant serait -2, qui est au-delà de 0."
    },
    {
      id: "d-boucles-for-1", lecon: "boucles-for", genre: "bug", type: "code",
      consigne: "Corrige le bug : on veut 1 x 4 = 4 jusqu'à 5 x 4 = 20.",
      depart: py`
        for i in range(5):
            print(f"{i} x 4 = {i * 4}")`,
      attendu: "1 x 4 = 4\n2 x 4 = 8\n3 x 4 = 12\n4 x 4 = 16\n5 x 4 = 20",
      indices: ["range(5) commence à 0 et s'arrête à 4.", "Utilise range(1, 6)."],
      solution: py`
        for i in range(1, 6):
            print(f"{i} x 4 = {i * 4}")`
    },
    {
      id: "d-for-texte-1", lecon: "for-texte", genre: "predire", type: "qcm",
      question: "Que va afficher ce code ?",
      code: py`
        n = 0
        for c in "a b c":
            n += 1
        print(n)`,
      choix: ["3", "5", "0"],
      bonne: 1,
      explication: "Il y a 5 caractères : a, espace, b, espace, c."
    },
    {
      id: "d-accumuler-1", lecon: "accumuler", genre: "predire", type: "qcm",
      question: "Que va afficher ce code ?",
      code: py`
        total = 0
        for i in range(1, 4):
            total += i * i
        print(total)`,
      choix: ["14", "6", "36"],
      bonne: 0,
      explication: "1 × 1 + 2 × 2 + 3 × 3 = 1 + 4 + 9 = 14."
    },
    {
      id: "d-accumuler-2", lecon: "accumuler", genre: "bug", type: "code",
      consigne: "Corrige le bug : le programme doit afficher seulement le total final, 15.",
      depart: py`
        total = 0
        for n in range(1, 6):
            total += n
            print(total)`,
      attendu: "15",
      indices: ["Le print est dans la boucle : il s'affiche à chaque tour.", "Retire le décalage du print."],
      solution: py`
        total = 0
        for n in range(1, 6):
            total += n
        print(total)`
    },
    {
      id: "d-while-1", lecon: "while", genre: "predire", type: "qcm",
      question: "Que va afficher ce code ?",
      code: py`
        n = 10
        while n > 3:
            n -= 4
        print(n)`,
      choix: ["2", "-2", "6"],
      bonne: 0,
      explication: "10 → 6 → 2. 2 n'est plus plus grand que 3 : la boucle s'arrête."
    },
    {
      id: "d-break-1", lecon: "break", genre: "predire", type: "qcm",
      question: "Que va afficher ce code ?",
      code: py`
        for c in "Python":
            if c == "h":
                break
            print(c)`,
      choix: ["P, y, t (une lettre par ligne)", "P, y, t, h", "Toutes les lettres de Python"],
      bonne: 0,
      explication: "On affiche P, y, t, puis on s'arrête en arrivant sur h, avant de l'afficher."
    },
    {
      id: "d-range-avance-2",
      lecon: "range-avance",
      genre: "predire",
      type: "qcm",
      question: "Combien de nombres ce code affiche-t-il ?",
      code: "for i in range(0, 20, 5):\n    print(i)",
      choix: ["4", "5", "20"],
      bonne: 0,
      explication: "range(0, 20, 5) donne 0, 5, 10 et 15 : le 20 est exclu, donc 4 nombres."
    },
    {
      id: "d-boucles-for-2",
      lecon: "boucles-for",
      genre: "bug",
      type: "code",
      consigne: "Corrige le bug : on veut afficher Tour 1, Tour 2 et Tour 3, chacun sur sa ligne.",
      depart: "for i in range(1, 4):\nprint(\"Tour\", i)",
      attendu: "Tour 1\nTour 2\nTour 3",
      indices: ["Exécute le code : Python attend un bloc décalé après le for.", "Décale la ligne du print de 4 espaces."],
      solution: "for i in range(1, 4):\n    print(\"Tour\", i)"
    },
    {
      id: "d-for-texte-2",
      lecon: "for-texte",
      genre: "bug",
      type: "code",
      consigne: "Corrige le bug : on veut afficher chaque lettre de chat, une par ligne.",
      depart: "for lettre in \"chat\":\n    print(\"lettre\")",
      attendu: "c\nh\na\nt",
      indices: ["Avec des guillemets, on affiche le mot « lettre », pas la variable.", "Écris print(lettre), sans guillemets."],
      solution: "for lettre in \"chat\":\n    print(lettre)"
    },
    {
      id: "d-while-2",
      lecon: "while",
      genre: "bug",
      type: "code",
      consigne: "Corrige le bug : ce compte à rebours doit afficher 3, 2, 1, puis Partez !",
      depart: "n = 3\nwhile n >= 0:\n    print(n)\n    n -= 1\nprint(\"Partez !\")",
      attendu: "3\n2\n1\nPartez !",
      indices: ["Exécute le code : il affiche un 0 en trop.", "La boucle doit continuer tant que n > 0."],
      solution: "n = 3\nwhile n > 0:\n    print(n)\n    n -= 1\nprint(\"Partez !\")"
    },
    {
      id: "d-break-2",
      lecon: "break",
      genre: "predire",
      type: "qcm",
      question: "Que va afficher ce code ?",
      code: "n = 0\nwhile True:\n    n += 2\n    if n > 5:\n        break\nprint(n)",
      choix: ["5", "6", "4"],
      bonne: 1,
      explication: "n vaut 2, puis 4, puis 6. 6 > 5 : break arrête la boucle, et on affiche 6."
    }
  ]
});
