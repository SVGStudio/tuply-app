/* Module 1 : Premiers pas (afficher, calculer, ranger dans des variables) */
TUPLY_MODULES.push({
  titre: "Premiers pas",
  sujet: "print, erreurs, calculs, variables",
  lecons: [
    /* ------------------------------------------------------------------ */
    {
      id: "print",
      titre: "Dire bonjour",
      duree: 5,
      notions: ["print"],
      etapes: [
        {
          texte: "Un **programme**, c'est une liste d'instructions que l'ordinateur suit dans l'ordre, de haut en bas.\n\nTa première instruction : `print`. Elle affiche quelque chose à l'écran.",
          code: py`print("Bonjour !")`
        },
        {
          texte: "Ce qu'on veut afficher se met **entre parenthèses**, juste après `print`.\n\nUn texte se met en plus **entre guillemets**. Les guillemets disent à Python : « ceci est du texte, recopie-le tel quel ».",
          code: py`print("J'apprends Python")`,
          astuce: "Un texte entre guillemets s'appelle une chaîne de caractères. Tu peux y mettre des espaces, des accents, des chiffres…"
        },
        {
          texte: "Chaque `print` affiche **une nouvelle ligne**. Python lit ton programme ligne par ligne, dans l'ordre.",
          code: py`
            print("Première ligne")
            print("Deuxième ligne")
            print("Troisième ligne")`
        },
        {
          texte: "À toi de vérifier que tu as compris les guillemets.",
          quiz: {
            question: "Que va afficher ce code ?",
            code: py`print("2 + 2")`,
            choix: ["4", "2 + 2", "Une erreur"],
            bonne: 1,
            explication: "Entre guillemets, c'est du texte : Python le recopie tel quel, sans calculer.",
            aide: "Regarde bien les guillemets autour de 2 + 2."
          }
        }
      ],
      retenir: "`print(\"…\")` affiche le texte entre guillemets, puis passe à la ligne.",
      exercices: [
        {
          type: "trous",
          consigne: "Complète le code pour afficher J'apprends Python.",
          code: py`___("J'apprends Python")`,
          reponses: ["print"],
          attendu: "J'apprends Python",
          indices: ["Quelle instruction affiche du texte à l'écran ?"]
        },
        {
          type: "code",
          consigne: "Affiche exactement : Bonjour Tuply",
          depart: "# Écris ton code ici\n",
          attendu: "Bonjour Tuply",
          indices: [
            "Utilise print, avec le texte entre parenthèses.",
            "N'oublie pas les guillemets autour du texte : print(\"…\")."
          ],
          solution: py`print("Bonjour Tuply")`
        },
        {
          type: "ordre",
          consigne: "Remets les lignes dans l'ordre pour afficher Un, puis Deux, puis Trois.",
          lignes: [`print("Un")`, `print("Deux")`, `print("Trois")`],
          indices: ["Python exécute les lignes de haut en bas."]
        },
        {
          type: "code",
          consigne: "Affiche deux lignes : Salut sur la première, À bientôt sur la deuxième.",
          attendu: "Salut\nÀ bientôt",
          indices: [
            "Il faut deux print, un par ligne.",
            "print(\"Salut\") puis, en dessous, print(\"À bientôt\")."
          ],
          solution: py`
            print("Salut")
            print("À bientôt")`
        }
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "erreurs-base",
      titre: "Les erreurs, pas de panique",
      duree: 5,
      notions: [],
      etapes: [
        {
          texte: "Tout le monde fait des erreurs en programmant, même les pros. Quand Python ne comprend pas une ligne, il s'arrête et affiche un **message d'erreur**.\n\nIci, `Print` a une majuscule : Python ne connaît pas ce nom.",
          code: py`Print("Salut")`
        },
        {
          texte: "Le message commence par le **type d'erreur** :\n• `NameError` : un nom inconnu (souvent une faute de frappe, ou des guillemets oubliés).\n• `SyntaxError` : la phrase est mal construite (une parenthèse ou un guillemet qui manque).",
          code: py`print("Salut)`
        },
        {
          texte: "Un **commentaire** commence par `#`. Python l'ignore complètement : il sert à laisser des notes pour les humains.",
          code: py`
            # Ce programme dit bonjour
            print("Bonjour")  # on peut aussi en mettre en fin de ligne`
        },
        {
          texte: "Petite vérification.",
          quiz: {
            question: "Quelle ligne est correcte ?",
            choix: ["print(Bonjour)", "print(\"Bonjour\")", "Print(\"Bonjour\")"],
            bonne: 1,
            explication: "print en minuscules, et le texte entre guillemets.",
            aide: "Il faut print en minuscules ET des guillemets autour du texte."
          }
        }
      ],
      retenir: "une erreur n'est pas grave : lis son type, regarde la ligne indiquée, et corrige.",
      exercices: [
        {
          type: "code",
          consigne: "Corrige le bug : ce code doit afficher Bonjour.",
          depart: py`print("Bonjour)`,
          attendu: "Bonjour",
          indices: [
            "Exécute le code : Python parle d'un texte qui n'est pas terminé.",
            "Il manque le guillemet de fin : print(\"Bonjour\")."
          ],
          solution: py`print("Bonjour")`
        },
        {
          type: "code",
          consigne: "Corrige le bug : ce code doit afficher Tuply.",
          depart: py`Print("Tuply")`,
          attendu: "Tuply",
          indices: ["Python fait la différence entre majuscules et minuscules.", "Écris print avec un p minuscule."],
          solution: py`print("Tuply")`
        },
        {
          type: "qcm",
          question: "Que va afficher ce code ?",
          code: py`
            # print("A")
            print("B")`,
          choix: ["A puis B", "B", "Une erreur"],
          bonne: 1,
          explication: "La première ligne commence par # : c'est un commentaire, Python l'ignore."
        }
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "calculs",
      titre: "Calculer avec Python",
      duree: 6,
      notions: [],
      etapes: [
        {
          texte: "Python sait calculer. Un nombre s'écrit **sans guillemets**, et `print` affiche le résultat du calcul.",
          code: py`
            print(2 + 3)
            print(10 - 4)`
        },
        {
          texte: "La multiplication s'écrit `*` et la division `/`.\n\nUne division donne toujours un **nombre à virgule** (Python écrit un point à la place de la virgule).",
          code: py`
            print(6 * 7)
            print(7 / 2)
            print(10 / 2)`
        },
        {
          texte: "Comme en maths, `*` et `/` passent avant `+` et `-`. Les **parenthèses** changent l'ordre.",
          code: py`
            print(2 + 3 * 4)
            print((2 + 3) * 4)`
        },
        {
          texte: "Attention à la différence entre texte et nombre.",
          quiz: {
            question: "Que va afficher ce code ?",
            code: py`print(10 - 2 * 3)`,
            choix: ["24", "4", "10 - 2 * 3"],
            bonne: 1,
            explication: "2 × 3 = 6 d'abord, puis 10 - 6 = 4.",
            aide: "La multiplication se calcule avant la soustraction."
          }
        }
      ],
      retenir: "`+ - * /` pour calculer. Un nombre s'écrit sans guillemets. `/` donne un nombre à virgule.",
      exercices: [
        {
          type: "code",
          consigne: "Affiche le résultat de 12 × 8 en laissant Python calculer.",
          attendu: "96",
          exige: ["*"],
          indices: ["La multiplication s'écrit *.", "print(12 * 8) — sans guillemets, sinon Python recopie le texte."],
          solution: py`print(12 * 8)`
        },
        {
          type: "trous",
          consigne: "Complète pour afficher 20 : on additionne 3 et 2, puis on multiplie par 4.",
          code: py`print(___ 3 + 2 ___ * 4)`,
          reponses: ["(", ")"],
          attendu: "20",
          indices: ["Il faut que l'addition soit calculée en premier.", "Les parenthèses passent avant tout."]
        },
        {
          type: "qcm",
          question: "Que va afficher ce code ?",
          code: py`print(9 / 3)`,
          choix: ["3", "3.0", "Une erreur"],
          bonne: 1,
          explication: "Une division avec / donne toujours un nombre à virgule, même quand elle tombe juste."
        },
        {
          type: "code",
          consigne: "Une place de cinéma coûte 9 €. Affiche le prix pour 4 places, plus 5 € de pop-corn.",
          attendu: "41",
          exige: ["*", "+"],
          indices: ["Le prix des places, c'est 9 * 4.", "print(9 * 4 + 5)"],
          solution: py`print(9 * 4 + 5)`
        }
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "division-entiere",
      titre: "Quotient, reste et puissance",
      duree: 6,
      notions: ["//", "%", "**"],
      etapes: [
        {
          texte: "`//` fait une **division entière** : elle garde seulement la partie entière du résultat.\n\nAvec 17 bonbons pour 5 enfants, chacun en a 3.",
          code: py`
            print(17 / 5)
            print(17 // 5)`
        },
        {
          texte: "`%` donne le **reste** de la division. Avec 17 bonbons pour 5 enfants, il en reste 2.",
          code: py`print(17 % 5)`,
          astuce: "Un nombre est pair quand le reste de sa division par 2 vaut 0 : 10 % 2 donne 0."
        },
        {
          texte: "`**` calcule une **puissance** : `2 ** 3`, c'est 2 × 2 × 2.",
          code: py`
            print(2 ** 3)
            print(10 ** 2)`
        },
        {
          texte: "Un exemple concret : convertir 135 minutes en heures et minutes.",
          code: py`
            print(135 // 60)
            print(135 % 60)`,
          quiz: {
            question: "Que donne 20 % 6 ?",
            choix: ["3", "2", "3.33"],
            bonne: 1,
            explication: "20 = 3 × 6 + 2 : le reste est 2.",
            aide: "% donne le reste : combien reste-t-il quand on fait des paquets de 6 avec 20 ?"
          }
        }
      ],
      retenir: "`//` donne le quotient entier, `%` le reste, `**` la puissance.",
      exercices: [
        {
          type: "code",
          consigne: "Un trajet dure 200 minutes. Affiche le nombre d'heures entières, puis le nombre de minutes qui restent (deux lignes).",
          attendu: "3\n20",
          exige: ["//", "%"],
          indices: ["Une heure, c'est 60 minutes : utilise // puis %.", "print(200 // 60) puis print(200 % 60)"],
          solution: py`
            print(200 // 60)
            print(200 % 60)`
        },
        {
          type: "trous",
          consigne: "Complète pour afficher 1000 (10 puissance 3).",
          code: py`print(10 ___ 3)`,
          reponses: ["**"],
          attendu: "1000"
        },
        {
          type: "qcm",
          question: "Comment savoir si 47 est pair ?",
          choix: ["Regarder si 47 // 2 vaut 0", "Regarder si 47 % 2 vaut 0", "Regarder si 47 / 2 vaut 0"],
          bonne: 1,
          explication: "Un nombre est pair si le reste de sa division par 2 vaut 0. Ici 47 % 2 vaut 1 : 47 est impair."
        }
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "variables",
      titre: "Les variables",
      duree: 7,
      notions: [],
      etapes: [
        {
          texte: "Une **variable** est une boîte avec une étiquette : on y range une valeur pour la réutiliser plus tard.\n\nOn la crée avec `=` : à gauche le nom, à droite la valeur.",
          code: py`
            age = 15
            print(age)`
        },
        {
          texte: "Pour afficher le **contenu** d'une variable, on écrit son nom **sans guillemets**. Avec des guillemets, Python afficherait juste le mot.",
          code: py`
            prenom = "Lina"
            print(prenom)
            print("prenom")`
        },
        {
          texte: "Une variable peut servir dans un calcul. Python remplace son nom par sa valeur.",
          code: py`
            prix = 4
            quantite = 3
            print(prix * quantite)`
        },
        {
          texte: "On peut **changer** la valeur d'une variable : la nouvelle valeur remplace l'ancienne.",
          code: py`
            score = 10
            score = 25
            print(score)`,
          astuce: "Un nom de variable s'écrit sans espace ni accent, et ne commence pas par un chiffre : prix_total, nb2… Python fait la différence entre Prix et prix."
        },
        {
          texte: "Vérifions.",
          quiz: {
            question: "Que va afficher ce code ?",
            code: py`
              x = 5
              x = 8
              print(x)`,
            choix: ["5", "8", "13"],
            bonne: 1,
            explication: "La deuxième ligne remplace 5 par 8 dans la boîte x.",
            aide: "Une variable ne garde qu'une seule valeur : la dernière rangée."
          }
        }
      ],
      retenir: "`nom = valeur` range une valeur dans une variable. Son nom, sans guillemets, donne sa valeur.",
      exercices: [
        {
          type: "code",
          consigne: "Crée une variable ville qui contient Lyon, puis affiche-la.",
          attendu: "Lyon",
          tests: py`assert ville == "Lyon", "La variable ville doit contenir \"Lyon\"."`,
          indices: ["ville = \"Lyon\" crée la variable.", "Puis print(ville), sans guillemets autour de ville."],
          solution: py`
            ville = "Lyon"
            print(ville)`
        },
        {
          type: "code",
          consigne: "Un rectangle mesure 7 de large et 4 de haut. Range ces valeurs dans largeur et hauteur, puis affiche l'aire (largeur × hauteur).",
          attendu: "28",
          tests: py`assert largeur == 7 and hauteur == 4, "Il faut largeur = 7 et hauteur = 4."`,
          exige: ["largeur * hauteur"],
          indices: ["Crée largeur = 7 et hauteur = 4.", "Affiche print(largeur * hauteur)."],
          solution: py`
            largeur = 7
            hauteur = 4
            print(largeur * hauteur)`
        },
        {
          type: "qcm",
          question: "Que va afficher ce code ?",
          code: py`
            a = 3
            b = a
            a = 10
            print(b)`,
          choix: ["3", "10", "Une erreur"],
          bonne: 0,
          explication: "b reçoit la valeur de a au moment où on écrit b = a, c'est-à-dire 3. Changer a ensuite ne change pas b."
        },
        {
          type: "trous",
          consigne: "Complète pour afficher le prix total (le prix d'un livre fois le nombre de livres).",
          code: py`
            prix = 12
            nombre = 3
            print(___ * ___)`,
          reponses: [["prix", "nombre"], ["nombre", "prix"]],
          attendu: "36"
        }
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "afficher-plusieurs",
      titre: "Afficher plusieurs choses",
      duree: 5,
      notions: [],
      etapes: [
        {
          texte: "`print` peut afficher plusieurs valeurs d'un coup : on les sépare par des **virgules**. Python met un espace entre elles.",
          code: py`print("J'ai", 15, "ans")`
        },
        {
          texte: "C'est très pratique pour mélanger du texte et des variables.",
          code: py`
            prenom = "Tom"
            points = 42
            print(prenom, "a", points, "points")`
        },
        {
          texte: "On peut aussi mettre un calcul au milieu.",
          code: py`
            prix = 3
            print("Total :", prix * 4, "€")`,
          quiz: {
            question: "Que va afficher print(\"A\", \"B\") ?",
            choix: ["AB", "A B", "A, B"],
            bonne: 1,
            explication: "Les virgules séparent les valeurs, et Python met un espace entre elles à l'affichage.",
            aide: "La virgule ne s'affiche pas : elle sépare les valeurs."
          }
        }
      ],
      retenir: "`print(a, b, c)` affiche les valeurs séparées par des espaces.",
      exercices: [
        {
          type: "code",
          consigne: "Avec les variables déjà écrites, affiche exactement : Lina a 16 ans",
          depart: py`
            prenom = "Lina"
            age = 16
          `,
          attendu: "Lina a 16 ans",
          exige: ["prenom", "age"],
          indices: ["Sépare les morceaux par des virgules dans print.", "print(prenom, \"a\", age, \"ans\")"],
          solution: py`
            prenom = "Lina"
            age = 16
            print(prenom, "a", age, "ans")`
        },
        {
          type: "trous",
          consigne: "Complète pour afficher : Total : 15",
          code: py`
            total = 15
            print("Total :"___ total)`,
          reponses: [","],
          attendu: "Total : 15"
        },
        {
          type: "code",
          consigne: "Un sac coûte 25 €. Affiche : Prix pour 3 sacs : 75 (en laissant Python faire le calcul).",
          depart: py`
            prix = 25
          `,
          attendu: "Prix pour 3 sacs : 75",
          exige: ["prix"],
          indices: ["Le calcul, c'est prix * 3.", "print(\"Prix pour 3 sacs :\", prix * 3)"],
          solution: py`
            prix = 25
            print("Prix pour 3 sacs :", prix * 3)`
        }
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "modifier-variable",
      titre: "Faire évoluer une variable",
      duree: 6,
      notions: ["+=", "-=", "*="],
      etapes: [
        {
          texte: "Pour ajouter 1 à une variable, on calcule sa nouvelle valeur à partir de l'ancienne : `score = score + 1`.\n\nPython calcule d'abord la droite (10 + 1), puis range le résultat dans `score`.",
          code: py`
            score = 10
            score = score + 1
            print(score)`
        },
        {
          texte: "C'est tellement courant qu'il existe un raccourci : `score += 1` veut dire « ajoute 1 à score ».\n\nDe même : `-=` pour retirer, `*=` pour multiplier.",
          code: py`
            vies = 3
            vies -= 1
            print(vies)
            argent = 20
            argent *= 2
            print(argent)`
        },
        {
          texte: "L'ordre des lignes compte : chaque ligne part de la valeur **à ce moment-là**.",
          code: py`
            n = 2
            n += 3
            n *= 10
            print(n)`,
          quiz: {
            question: "Que va afficher ce code ?",
            code: py`
              pieces = 5
              pieces += 10
              pieces -= 3
              print(pieces)`,
            choix: ["12", "5", "18"],
            bonne: 0,
            explication: "5 + 10 = 15, puis 15 - 3 = 12.",
            aide: "Suis la valeur de pieces ligne après ligne."
          }
        }
      ],
      retenir: "`x += 1` ajoute 1 à x. Pareil avec `-=` et `*=`.",
      exercices: [
        {
          type: "code",
          consigne: "Tu as 50 €. Tu dépenses 18 €, puis tu reçois 10 €. Utilise -= et += sur la variable argent, puis affiche-la.",
          depart: py`
            argent = 50
          `,
          attendu: "42",
          exige: ["-=", "+="],
          indices: ["argent -= 18 retire 18.", "Puis argent += 10 et print(argent)."],
          solution: py`
            argent = 50
            argent -= 18
            argent += 10
            print(argent)`
        },
        {
          type: "ordre",
          consigne: "Remets les lignes dans l'ordre pour que le programme affiche 9.",
          lignes: ["n = 1", "n += 2", "n *= 3", "print(n)"],
          attendu: "9",
          indices: ["On part de 1. Pour arriver à 9, il faut d'abord ajouter, puis multiplier."]
        },
        {
          type: "qcm",
          question: "Que va afficher ce code ?",
          code: py`
            x = 4
            x *= 2
            x += x
            print(x)`,
          choix: ["8", "16", "12"],
          bonne: 1,
          explication: "4 × 2 = 8, puis 8 + 8 = 16."
        }
      ]
    }
  ],

  defis: [
    {
      id: "d-print-1", lecon: "print", genre: "bug", type: "code",
      consigne: "Corrige le bug : ce code doit afficher Bonjour.",
      depart: py`print(Bonjour)`,
      attendu: "Bonjour",
      indices: ["Exécute le code : Python croit que Bonjour est un nom de variable.", "Un texte s'écrit entre guillemets : print(\"Bonjour\")."],
      solution: py`print("Bonjour")`
    },
    {
      id: "d-print-2", lecon: "print", genre: "predire", type: "qcm",
      question: "Combien de lignes ce code affiche-t-il ?",
      code: py`
        print("A")
        print("B C")
        print("D")`,
      choix: ["3", "4", "1"],
      bonne: 0,
      explication: "Un print = une ligne. « B C » est un seul texte, affiché sur une seule ligne."
    },
    {
      id: "d-erreurs-1", lecon: "erreurs-base", genre: "bug", type: "code",
      consigne: "Corrige les deux bugs : ce code doit afficher Salut puis Ça va ?",
      depart: py`
        print("Salut")
        Print("Ça va ?"`,
      attendu: "Salut\nÇa va ?",
      indices: ["Regarde la majuscule, puis la fin de la deuxième ligne.", "print en minuscules, et une parenthèse fermante à la fin."],
      solution: py`
        print("Salut")
        print("Ça va ?")`
    },
    {
      id: "d-calculs-1", lecon: "calculs", genre: "predire", type: "qcm",
      question: "Que va afficher ce code ?",
      code: py`print(2 + 3 * 4)`,
      choix: ["20", "14", "24"],
      bonne: 1,
      explication: "Comme en maths, la multiplication passe avant l'addition : 3 × 4 = 12, puis 2 + 12 = 14."
    },
    {
      id: "d-calculs-2", lecon: "calculs", genre: "bug", type: "code",
      consigne: "Corrige le bug : on veut la moyenne de 12 et 18, c'est-à-dire 15.0.",
      depart: py`print(12 + 18 / 2)`,
      attendu: "15.0",
      indices: ["La division se fait avant l'addition.", "Ajoute des parenthèses autour de 12 + 18."],
      solution: py`print((12 + 18) / 2)`
    },
    {
      id: "d-division-1", lecon: "division-entiere", genre: "predire", type: "qcm",
      question: "Que va afficher ce code ?",
      code: py`print(17 % 5)`,
      choix: ["3", "2", "3.4"],
      bonne: 1,
      explication: "% donne le reste de la division : 17 = 3 × 5 + 2."
    },
    {
      id: "d-division-2", lecon: "division-entiere", genre: "predire", type: "qcm",
      question: "Que va afficher ce code ?",
      code: py`print(2 ** 4)`,
      choix: ["8", "16", "6"],
      bonne: 1,
      explication: "2 ** 4 = 2 × 2 × 2 × 2 = 16."
    },
    {
      id: "d-variables-1", lecon: "variables", genre: "bug", type: "code",
      consigne: "Corrige le bug : ce code doit afficher 30.",
      depart: py`
        largeur = 5
        hauteur = 6
        print(Largeur * hauteur)`,
      attendu: "30",
      indices: ["Python fait la différence entre majuscules et minuscules.", "La variable s'appelle largeur, avec un l minuscule."],
      solution: py`
        largeur = 5
        hauteur = 6
        print(largeur * hauteur)`
    },
    {
      id: "d-variables-2", lecon: "variables", genre: "predire", type: "qcm",
      question: "Que va afficher ce code ?",
      code: py`
        nom = "Sam"
        print("nom")`,
      choix: ["Sam", "nom", "Une erreur"],
      bonne: 1,
      explication: "\"nom\" entre guillemets est un texte : Python affiche le mot nom, pas le contenu de la variable."
    },
    {
      id: "d-afficher-1", lecon: "afficher-plusieurs", genre: "predire", type: "qcm",
      question: "Que va afficher ce code ?",
      code: py`
        a = 2
        print("a", a, a + 1)`,
      choix: ["a 2 3", "2 2 3", "a a a + 1"],
      bonne: 0,
      explication: "\"a\" est un texte, a vaut 2, et a + 1 vaut 3."
    },
    {
      id: "d-modifier-1", lecon: "modifier-variable", genre: "bug", type: "code",
      consigne: "Corrige le bug : le compteur doit valoir 3 à la fin.",
      depart: py`
        compteur = 0
        compteur + 1
        compteur + 1
        compteur + 1
        print(compteur)`,
      attendu: "3",
      indices: ["compteur + 1 calcule, mais ne range rien dans compteur.", "Remplace chaque compteur + 1 par compteur += 1."],
      solution: py`
        compteur = 0
        compteur += 1
        compteur += 1
        compteur += 1
        print(compteur)`
    },
    {
      id: "d-print-3",
      lecon: "print",
      genre: "bug",
      type: "code",
      consigne: "Corrige le bug : ce code doit afficher Salut !",
      depart: "print \"Salut !\"",
      attendu: "Salut !",
      indices: ["Exécute le code : Python réclame quelque chose autour du texte.", "Ce que print affiche va entre parenthèses : print(\"Salut !\")."],
      solution: "print(\"Salut !\")"
    },
    {
      id: "d-erreurs-2",
      lecon: "erreurs-base",
      genre: "predire",
      type: "qcm",
      question: "Quel type d'erreur provoque ce code ?",
      code: "print(\"Bonjour\"",
      choix: ["NameError", "SyntaxError", "Aucune erreur"],
      bonne: 1,
      explication: "Il manque la parenthèse fermante : la phrase est mal construite, c'est une SyntaxError."
    },
    {
      id: "d-erreurs-3",
      lecon: "erreurs-base",
      genre: "bug",
      type: "code",
      consigne: "Corrige le bug : ce code doit afficher Au revoir.",
      depart: "prnt(\"Au revoir\")",
      attendu: "Au revoir",
      indices: ["Exécute le code : Python ne connaît pas ce nom (NameError).", "Il manque une lettre : print."],
      solution: "print(\"Au revoir\")"
    },
    {
      id: "d-calculs-3",
      lecon: "calculs",
      genre: "predire",
      type: "qcm",
      question: "Que va afficher ce code ?",
      code: "print(10 / 4)",
      choix: ["2", "2.5", "2.4"],
      bonne: 1,
      explication: "La division / donne toujours un nombre décimal : 10 / 4 = 2.5."
    },
    {
      id: "d-division-3",
      lecon: "division-entiere",
      genre: "bug",
      type: "code",
      consigne: "Corrige le bug : on partage 23 bonbons entre 4 enfants. Affiche combien chacun en reçoit, c'est-à-dire 5.",
      depart: "print(23 / 4)",
      attendu: "5",
      indices: ["/ donne 5.75 : on veut seulement la partie entière.", "Utilise la division entière // ."],
      solution: "print(23 // 4)"
    },
    {
      id: "d-variables-3",
      lecon: "variables",
      genre: "predire",
      type: "qcm",
      question: "Que va afficher ce code ?",
      code: "a = 3\nb = a + 2\nprint(b * 2)",
      choix: ["10", "8", "7"],
      bonne: 0,
      explication: "b vaut 3 + 2 = 5, puis on affiche 5 × 2 = 10."
    },
    {
      id: "d-afficher-2",
      lecon: "afficher-plusieurs",
      genre: "bug",
      type: "code",
      consigne: "Corrige le bug : ce code doit afficher Score : 12",
      depart: "score = 12\nprint(\"Score :\" score)",
      attendu: "Score : 12",
      indices: ["Pour afficher plusieurs valeurs, print a besoin d'un séparateur entre elles.", "Ajoute une virgule entre \"Score :\" et score."],
      solution: "score = 12\nprint(\"Score :\", score)"
    },
    {
      id: "d-afficher-3",
      lecon: "afficher-plusieurs",
      genre: "predire",
      type: "qcm",
      question: "Que va afficher ce code ?",
      code: "print(1, \"+\", 1, \"=\", 1 + 1)",
      choix: ["1 + 1 = 2", "1+1=2", "1 + 1 = 1 + 1"],
      bonne: 0,
      explication: "print met un espace entre chaque valeur, et 1 + 1 sans guillemets est calculé : 2."
    },
    {
      id: "d-modifier-2",
      lecon: "modifier-variable",
      genre: "predire",
      type: "qcm",
      question: "Que va afficher ce code ?",
      code: "vies = 3\nvies -= 1\nvies += 5\nprint(vies)",
      choix: ["9", "7", "2"],
      bonne: 1,
      explication: "3 − 1 = 2, puis 2 + 5 = 7."
    },
    {
      id: "d-modifier-3",
      lecon: "modifier-variable",
      genre: "bug",
      type: "code",
      consigne: "Corrige le bug : on ajoute 20 points, il faut afficher 40.",
      depart: "points = 20\npoints =+ 20\nprint(points)",
      attendu: "40",
      indices: ["=+ n'est pas +=. Ici, Python comprend points = +20.", "Écris points += 20."],
      solution: "points = 20\npoints += 20\nprint(points)"
    }
  ]
});
