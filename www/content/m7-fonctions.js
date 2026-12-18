/* Module 7 : Fonctions */
TUPLY_MODULES.push({
  titre: "Fonctions",
  sujet: "def, paramètres, return, valeurs par défaut",
  lecons: [
    /* ------------------------------------------------------------------ */
    {
      id: "def",
      titre: "Créer une fonction",
      duree: 6,
      notions: ["def"],
      etapes: [
        {
          texte: "Une **fonction** est un bloc de code qui porte un nom. On l'écrit une fois, puis on peut l'utiliser autant de fois qu'on veut.\n\nTu en connais déjà : `print`, `len`… Maintenant, tu vas créer les tiennes avec `def`.",
          code: py`
            def saluer():
                print("Bonjour !")
                print("Bienvenue sur Tuply")`,
          sortie: false
        },
        {
          texte: "Créer une fonction ne l'exécute pas : il faut l'**appeler**, en écrivant son nom suivi de parenthèses.",
          code: py`
            def saluer():
                print("Bonjour !")
                print("Bienvenue sur Tuply")

            saluer()
            saluer()`
        },
        {
          texte: "La fonction doit être créée **avant** d'être appelée : Python lit de haut en bas.",
          code: py`
            dessiner()

            def dessiner():
                print("***")`,
          quiz: {
            question: "Que va afficher ce code ?",
            code: py`
              def coucou():
                  print("Coucou")`,
            choix: ["Coucou", "Rien du tout", "Une erreur"],
            bonne: 1,
            explication: "La fonction est créée mais jamais appelée : il manque coucou() en dessous.",
            aide: "Une fonction s'exécute seulement quand on l'appelle."
          }
        }
      ],
      retenir: "`def nom():` crée une fonction, `nom()` l'exécute.",
      exercices: [
        {
          type: "code",
          consigne: "Crée une fonction encourager qui affiche Tu vas y arriver ! puis appelle-la deux fois.",
          attendu: "Tu vas y arriver !\nTu vas y arriver !",
          exige: ["def"],
          tests: py`assert callable(encourager), "Il faut une fonction nommée encourager."`,
          indices: ["Commence par def encourager(): puis, décalé, le print.", "Après la fonction, sans décalage, écris encourager() deux fois."],
          solution: py`
            def encourager():
                print("Tu vas y arriver !")

            encourager()
            encourager()`
        },
        {
          type: "ordre",
          consigne: "Remets les lignes dans l'ordre : on crée la fonction ligne, puis on l'appelle.",
          lignes: ["def ligne():", "    print(\"----------\")", "ligne()"]
        },
        {
          type: "trous",
          consigne: "Complète pour créer et appeler la fonction bip.",
          code: py`
            ___ bip():
                print("Bip !")

            ___()`,
          reponses: ["def", "bip"],
          attendu: "Bip !"
        }
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "parametres",
      titre: "Les paramètres",
      duree: 7,
      notions: [],
      etapes: [
        {
          texte: "Un **paramètre** est une variable que la fonction reçoit quand on l'appelle. Il se met entre les parenthèses du `def`.",
          code: py`
            def saluer(prenom):
                print(f"Bonjour {prenom} !")

            saluer("Lina")
            saluer("Tom")`
        },
        {
          texte: "À l'appel, la valeur entre parenthèses (on dit **l'argument**) remplit le paramètre. On peut en avoir plusieurs, séparés par des virgules, dans le même ordre.",
          code: py`
            def presenter(nom, age):
                print(nom, "a", age, "ans")

            presenter("Sam", 15)`
        },
        {
          texte: "La même fonction fait ainsi des choses différentes selon ce qu'on lui donne.",
          code: py`
            def table(n):
                for i in range(1, 4):
                    print(f"{n} x {i} = {n * i}")

            table(2)
            table(9)`,
          quiz: {
            question: "Que va afficher ce code ?",
            code: py`
              def double(x):
                  print(x * 2)

              double(4)`,
            choix: ["x * 2", "8", "4"],
            bonne: 1,
            explication: "À l'appel, x reçoit 4, et la fonction affiche 4 × 2 = 8.",
            aide: "Le paramètre x prend la valeur donnée à l'appel."
          }
        }
      ],
      retenir: "`def f(a, b):` reçoit des valeurs à chaque appel : `f(1, 2)`.",
      exercices: [
        {
          type: "code",
          consigne: "Crée une fonction carre(n) qui affiche n × n. Appelle-la avec 4, puis avec 7.",
          attendu: "16\n49",
          exige: ["def"],
          tests: py`assert callable(carre), "Il faut une fonction nommée carre."`,
          indices: ["def carre(n): puis print(n * n) décalé.", "Ensuite carre(4) et carre(7)."],
          solution: py`
            def carre(n):
                print(n * n)

            carre(4)
            carre(7)`
        },
        {
          type: "trous",
          consigne: "Complète pour afficher Lina a gagné 3 points.",
          code: py`
            def annoncer(nom, points):
                print(nom, "a gagné", points, "points")

            annoncer(___, ___)`,
          reponses: [["\"Lina\"", "'Lina'"], "3"],
          attendu: "Lina a gagné 3 points"
        },
        {
          type: "code",
          consigne: "Crée une fonction cadre(mot) qui affiche le mot entouré d'étoiles : *mot*. Appelle-la avec Python.",
          attendu: "*Python*",
          exige: ["def"],
          indices: ["def cadre(mot):", "print(\"*\" + mot + \"*\") puis cadre(\"Python\")."],
          solution: py`
            def cadre(mot):
                print("*" + mot + "*")

            cadre("Python")`
        }
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "return",
      titre: "Renvoyer une valeur",
      duree: 8,
      notions: ["return", "None"],
      etapes: [
        {
          texte: "Jusqu'ici, nos fonctions affichaient. Souvent, on veut plutôt qu'elles **calculent** un résultat et nous le **donnent**, pour s'en servir ensuite. C'est le rôle de `return`.",
          code: py`
            def aire(largeur, hauteur):
                return largeur * hauteur

            a = aire(4, 5)
            print(a)
            print(aire(2, 3) + 10)`
        },
        {
          texte: "**Afficher n'est pas renvoyer.** Une fonction sans `return` renvoie `None` (« rien »), même si elle affiche quelque chose.",
          code: py`
            def avec_print(x):
                print(x * 2)

            def avec_return(x):
                return x * 2

            r = avec_print(5)
            print("r vaut", r)
            print("avec return :", avec_return(5))`
        },
        {
          texte: "`return` **arrête** la fonction immédiatement. On peut donc en avoir plusieurs, par exemple dans un `if`.",
          code: py`
            def signe(n):
                if n > 0:
                    return "positif"
                if n < 0:
                    return "négatif"
                return "zéro"

            print(signe(-4))
            print(signe(0))`,
          quiz: {
            question: "Que va afficher ce code ?",
            code: py`
              def f(x):
                  return x + 1
                  print("coucou")

              print(f(1))`,
            choix: ["coucou puis 2", "2", "1"],
            bonne: 1,
            explication: "return arrête la fonction : print(\"coucou\") n'est jamais exécuté.",
            aide: "Que se passe-t-il après un return ?"
          }
        }
      ],
      retenir: "`return valeur` renvoie un résultat et arrête la fonction. Sans return, la fonction renvoie None.",
      exercices: [
        {
          type: "code",
          consigne: "Crée une fonction moyenne(a, b) qui renvoie la moyenne de a et b. Affiche moyenne(12, 17).",
          attendu: "14.5",
          exige: ["def", "return"],
          tests: py`
            assert moyenne(10, 20) == 15, "moyenne(10, 20) doit renvoyer 15."
            assert moyenne(0, 1) == 0.5`,
          indices: ["La moyenne, c'est (a + b) / 2.", "def moyenne(a, b):\n    return (a + b) / 2"],
          solution: py`
            def moyenne(a, b):
                return (a + b) / 2

            print(moyenne(12, 17))`
        },
        {
          type: "code",
          consigne: "Crée une fonction est_pair(n) qui renvoie True si n est pair, False sinon. Affiche est_pair(10) puis est_pair(7).",
          attendu: "True\nFalse",
          exige: ["def", "return"],
          tests: py`
            assert est_pair(4) is True, "est_pair(4) doit renvoyer True."
            assert est_pair(3) is False, "est_pair(3) doit renvoyer False."`,
          indices: ["Un nombre est pair si n % 2 == 0.", "return n % 2 == 0 renvoie directement True ou False."],
          solution: py`
            def est_pair(n):
                return n % 2 == 0

            print(est_pair(10))
            print(est_pair(7))`
        },
        {
          type: "code",
          consigne: "Corrige le bug : prix_ttc doit renvoyer le prix avec 20 % de taxe, pour que le programme affiche 120.0.",
          depart: py`
            def prix_ttc(prix):
                print(prix * 1.2)

            total = prix_ttc(100)
            print(total)`,
          attendu: "120.0",
          exige: ["return"],
          indices: ["La fonction affiche, mais ne renvoie rien : total vaut None.", "Remplace print(prix * 1.2) par return prix * 1.2."],
          solution: py`
            def prix_ttc(prix):
                return prix * 1.2

            total = prix_ttc(100)
            print(total)`
        },
        {
          type: "trous",
          consigne: "Complète pour que plus_grand renvoie le plus grand des deux nombres.",
          code: py`
            def plus_grand(a, b):
                if a > b:
                    ___ a
                return ___

            print(plus_grand(3, 8))`,
          reponses: ["return", "b"],
          attendu: "8"
        }
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "parametres-defaut",
      titre: "Valeurs par défaut",
      duree: 6,
      notions: [],
      etapes: [
        {
          texte: "Un paramètre peut avoir une **valeur par défaut** : elle est utilisée si on ne donne rien à l'appel.",
          code: py`
            def saluer(nom, salut="Bonjour"):
                print(salut, nom)

            saluer("Lina")
            saluer("Tom", "Salut")`
        },
        {
          texte: "On peut aussi nommer les arguments à l'appel. L'ordre n'a alors plus d'importance, et le code est plus clair.",
          code: py`
            def rectangle(largeur, hauteur=1):
                return largeur * hauteur

            print(rectangle(5))
            print(rectangle(hauteur=3, largeur=4))`,
          quiz: {
            question: "Que va afficher ce code ?",
            code: py`
              def puissance(x, n=2):
                  return x ** n

              print(puissance(3))`,
            choix: ["9", "3", "27"],
            bonne: 0,
            explication: "n n'est pas donné : il vaut 2 par défaut. 3 ** 2 = 9.",
            aide: "Quelle valeur prend n si on ne le donne pas ?"
          }
        }
      ],
      retenir: "`def f(a, b=10):` : b vaut 10 si on ne le donne pas.",
      exercices: [
        {
          type: "code",
          consigne: "Crée une fonction prix_final(prix, remise=0) qui renvoie prix - remise. Affiche prix_final(50) puis prix_final(50, 15).",
          attendu: "50\n35",
          exige: ["def", "return"],
          tests: py`assert prix_final(10) == 10 and prix_final(10, 3) == 7, "prix_final doit renvoyer prix - remise, avec remise = 0 par défaut."`,
          indices: ["def prix_final(prix, remise=0):", "return prix - remise"],
          solution: py`
            def prix_final(prix, remise=0):
                return prix - remise

            print(prix_final(50))
            print(prix_final(50, 15))`
        },
        {
          type: "trous",
          consigne: "Complète pour que repeter affiche 3 fois le mot par défaut.",
          code: py`
            def repeter(mot, fois=___):
                for i in range(fois):
                    print(mot)

            repeter("Ho")`,
          reponses: ["3"],
          attendu: "Ho\nHo\nHo"
        }
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "fonctions-ensemble",
      titre: "Des fonctions qui travaillent ensemble",
      duree: 7,
      notions: [],
      etapes: [
        {
          texte: "Une fonction peut en **appeler une autre**. On découpe ainsi un gros problème en petites fonctions simples.",
          code: py`
            def carre(x):
                return x * x

            def somme_des_carres(a, b):
                return carre(a) + carre(b)

            print(somme_des_carres(3, 4))`
        },
        {
          texte: "Les variables créées **dans** une fonction sont **locales** : elles n'existent que pendant l'appel, et pas en dehors.",
          code: py`
            def calcul():
                resultat = 42
                return resultat

            print(calcul())
            print(resultat)`
        },
        {
          texte: "C'est pour ça qu'on utilise `return` : c'est la façon propre de faire sortir un résultat d'une fonction.",
          code: py`
            def ttc(prix):
                return prix * 1.2

            def facture(prix):
                print(f"HT : {prix} €, TTC : {ttc(prix)} €")

            facture(50)`,
          quiz: {
            question: "Que va afficher ce code ?",
            code: py`
              def a():
                  return 2

              def b():
                  return a() * 5

              print(b())`,
            choix: ["10", "2", "5"],
            bonne: 0,
            explication: "b appelle a, qui renvoie 2, puis multiplie par 5.",
            aide: "Commence par ce que renvoie a()."
          }
        }
      ],
      retenir: "Les fonctions peuvent s'appeler entre elles. Leurs variables sont locales : on fait sortir un résultat avec return.",
      exercices: [
        {
          type: "code",
          consigne: "Crée double(x) qui renvoie x × 2, puis quadruple(x) qui utilise double deux fois. Affiche quadruple(5).",
          attendu: "20",
          exige: ["def", "return"],
          tests: py`
            assert double(3) == 6, "double(3) doit renvoyer 6."
            assert quadruple(3) == 12, "quadruple(3) doit renvoyer 12."`,
          indices: ["def double(x): return x * 2", "def quadruple(x): return double(double(x))"],
          solution: py`
            def double(x):
                return x * 2

            def quadruple(x):
                return double(double(x))

            print(quadruple(5))`
        },
        {
          type: "qcm",
          question: "Pourquoi ce code provoque-t-il une erreur ?",
          code: py`
            def preparer():
                message = "Prêt"

            preparer()
            print(message)`,
          choix: ["message n'existe que dans la fonction", "Il manque des guillemets", "preparer n'est pas appelée"],
          bonne: 0,
          explication: "message est une variable locale : elle disparaît à la fin de l'appel. Il faudrait la renvoyer avec return."
        }
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "fonctions-listes",
      titre: "Fonctions et listes",
      duree: 8,
      notions: [],
      etapes: [
        {
          texte: "Une fonction peut recevoir une liste, la parcourir et renvoyer un résultat.",
          code: py`
            def total(prix):
                s = 0
                for p in prix:
                    s += p
                return s

            print(total([3, 8, 5]))`
        },
        {
          texte: "Elle peut aussi **construire et renvoyer** une nouvelle liste.",
          code: py`
            def positifs(nombres):
                return [n for n in nombres if n > 0]

            print(positifs([3, -1, 0, 7, -5]))`
        },
        {
          texte: "Et renvoyer **plusieurs valeurs** d'un coup : elles forment un tuple, qu'on déballe à l'appel.",
          code: py`
            def mini_maxi(nombres):
                return min(nombres), max(nombres)

            petit, grand = mini_maxi([4, 9, 1, 7])
            print(petit, grand)`,
          quiz: {
            question: "Que va afficher ce code ?",
            code: py`
              def compter(l, x):
                  n = 0
                  for e in l:
                      if e == x:
                          n += 1
                  return n

              print(compter([1, 2, 1, 1], 1))`,
            choix: ["3", "1", "4"],
            bonne: 0,
            explication: "Il y a trois 1 dans la liste.",
            aide: "La fonction compte les éléments égaux à x."
          }
        }
      ],
      retenir: "Une fonction peut prendre une liste, en construire une autre, et renvoyer plusieurs valeurs.",
      exercices: [
        {
          type: "code",
          consigne: "Crée une fonction moyenne(notes) qui renvoie la moyenne d'une liste. Affiche moyenne([12, 15, 18]).",
          attendu: "15.0",
          exige: ["def", "return"],
          tests: py`assert moyenne([10, 20]) == 15, "moyenne([10, 20]) doit renvoyer 15."`,
          indices: ["La moyenne, c'est sum(notes) / len(notes).", "def moyenne(notes):\n    return sum(notes) / len(notes)"],
          solution: py`
            def moyenne(notes):
                return sum(notes) / len(notes)

            print(moyenne([12, 15, 18]))`
        },
        {
          type: "code",
          consigne: "Crée une fonction longs(mots, n) qui renvoie la liste des mots de plus de n lettres. Affiche longs([\"chat\", \"girafe\", \"ours\", \"éléphant\"], 4).",
          attendu: "['girafe', 'éléphant']",
          exige: ["def", "return"],
          tests: py`assert longs(["ab", "abc"], 2) == ["abc"], "longs([\"ab\", \"abc\"], 2) doit renvoyer [\"abc\"]."`,
          indices: ["Garde les mots m tels que len(m) > n.", "return [m for m in mots if len(m) > n]"],
          solution: py`
            def longs(mots, n):
                return [m for m in mots if len(m) > n]

            print(longs(["chat", "girafe", "ours", "éléphant"], 4))`
        },
        {
          type: "code",
          consigne: "Crée une fonction bilan(notes) qui renvoie deux valeurs : la plus petite et la plus grande note. Affiche-les sous la forme 7 18.",
          depart: py`
            notes = [12, 7, 18, 10]
          `,
          attendu: "7 18",
          exige: ["def", "return"],
          tests: py`assert bilan([5, 1, 9]) == (1, 9), "bilan([5, 1, 9]) doit renvoyer (1, 9)."`,
          indices: ["return min(notes), max(notes)", "bas, haut = bilan(notes) puis print(bas, haut)."],
          solution: py`
            notes = [12, 7, 18, 10]

            def bilan(notes):
                return min(notes), max(notes)

            bas, haut = bilan(notes)
            print(bas, haut)`
        }
      ]
    }
  ],

  defis: [
    {
      id: "d-def-1", lecon: "def", genre: "bug", type: "code",
      consigne: "Corrige le bug : le programme doit afficher Salut.",
      depart: py`
        def dire_salut():
            print("Salut")

        dire_salut`,
      attendu: "Salut",
      indices: ["Pour appeler une fonction, il faut des parenthèses.", "Écris dire_salut()."],
      solution: py`
        def dire_salut():
            print("Salut")

        dire_salut()`
    },
    {
      id: "d-parametres-1", lecon: "parametres", genre: "predire", type: "qcm",
      question: "Que va afficher ce code ?",
      code: py`
        def f(a, b):
            print(a - b)

        f(2, 10)`,
      choix: ["8", "-8", "Une erreur"],
      bonne: 1,
      explication: "a reçoit 2 et b reçoit 10, dans cet ordre : 2 - 10 = -8."
    },
    {
      id: "d-return-1", lecon: "return", genre: "predire", type: "qcm",
      question: "Que va afficher ce code ?",
      code: py`
        def f(x):
            x * 3

        print(f(2))`,
      choix: ["6", "None", "Une erreur"],
      bonne: 1,
      explication: "La fonction calcule x * 3 mais ne le renvoie pas : sans return, elle renvoie None."
    },
    {
      id: "d-return-2", lecon: "return", genre: "bug", type: "code",
      consigne: "Corrige le bug : est_majeur(20) doit renvoyer True, et est_majeur(15) False.",
      depart: py`
        def est_majeur(age):
            if age >= 18:
                return True
            return True

        print(est_majeur(20))
        print(est_majeur(15))`,
      attendu: "True\nFalse",
      indices: ["Le dernier return est atteint quand l'âge est inférieur à 18.", "Il doit renvoyer False."],
      solution: py`
        def est_majeur(age):
            if age >= 18:
                return True
            return False

        print(est_majeur(20))
        print(est_majeur(15))`
    },
    {
      id: "d-defaut-1", lecon: "parametres-defaut", genre: "predire", type: "qcm",
      question: "Que va afficher ce code ?",
      code: py`
        def f(a, b=5):
            return a + b

        print(f(1) + f(1, 1))`,
      choix: ["8", "12", "7"],
      bonne: 0,
      explication: "f(1) = 1 + 5 = 6, f(1, 1) = 2. 6 + 2 = 8."
    },
    {
      id: "d-fonctions-listes-1", lecon: "fonctions-listes", genre: "bug", type: "code",
      consigne: "Corrige le bug : somme doit renvoyer la somme de toute la liste, 10.",
      depart: py`
        def somme(l):
            s = 0
            for x in l:
                s += x
                return s

        print(somme([1, 2, 3, 4]))`,
      attendu: "10",
      indices: ["Le return est dans la boucle : la fonction s'arrête au premier tour.", "Retire un niveau de décalage au return."],
      solution: py`
        def somme(l):
            s = 0
            for x in l:
                s += x
            return s

        print(somme([1, 2, 3, 4]))`
    },
    {
      id: "d-def-2",
      lecon: "def",
      genre: "predire",
      type: "qcm",
      question: "Combien de fois Coucou est-il affiché ?",
      code: "def saluer():\n    print(\"Coucou\")\n\nsaluer()\nsaluer()",
      choix: ["1", "2", "3"],
      bonne: 1,
      explication: "La définition n'affiche rien. Chaque appel saluer() affiche Coucou : 2 appels, 2 fois."
    },
    {
      id: "d-parametres-2",
      lecon: "parametres",
      genre: "bug",
      type: "code",
      consigne: "Corrige le bug : ce code doit afficher Bonjour Ana.",
      depart: "def saluer(nom):\n    print(\"Bonjour\", nom)\n\nsaluer()",
      attendu: "Bonjour Ana",
      indices: ["Exécute le code : la fonction attend une valeur pour nom.", "Appelle saluer(\"Ana\")."],
      solution: "def saluer(nom):\n    print(\"Bonjour\", nom)\n\nsaluer(\"Ana\")"
    },
    {
      id: "d-defaut-2",
      lecon: "parametres-defaut",
      genre: "bug",
      type: "code",
      consigne: "Corrige le bug : sans deuxième valeur, puissance doit mettre au carré. puissance(5) doit donner 25.",
      depart: "def puissance(x, n):\n    return x ** n\n\nprint(puissance(5))",
      attendu: "25",
      indices: ["Exécute le code : il manque une valeur pour n.", "Donne une valeur par défaut à n : def puissance(x, n=2):"],
      solution: "def puissance(x, n=2):\n    return x ** n\n\nprint(puissance(5))"
    },
    {
      id: "d-ensemble-1",
      lecon: "fonctions-ensemble",
      genre: "predire",
      type: "qcm",
      question: "Que va afficher ce code ?",
      code: "def double(x):\n    return x * 2\n\ndef quadruple(x):\n    return double(double(x))\n\nprint(quadruple(3))",
      choix: ["6", "12", "9"],
      bonne: 1,
      explication: "double(3) donne 6, puis double(6) donne 12."
    },
    {
      id: "d-ensemble-2",
      lecon: "fonctions-ensemble",
      genre: "bug",
      type: "code",
      consigne: "Corrige le bug : aire_carre doit utiliser carre et renvoyer 16 pour un côté de 4.",
      depart: "def carre(x):\n    return x * x\n\ndef aire_carre(cote):\n    carre(cote)\n\nprint(aire_carre(4))",
      attendu: "16",
      indices: ["Exécute le code : il affiche None, aire_carre ne renvoie rien.", "Écris return carre(cote)."],
      solution: "def carre(x):\n    return x * x\n\ndef aire_carre(cote):\n    return carre(cote)\n\nprint(aire_carre(4))"
    },
    {
      id: "d-fonctions-listes-2",
      lecon: "fonctions-listes",
      genre: "predire",
      type: "qcm",
      question: "Que va afficher ce code ?",
      code: "def positifs(l):\n    return [x for x in l if x > 0]\n\nprint(positifs([3, -1, 0, 5]))",
      choix: ["[3, 0, 5]", "[3, 5]", "[-1]"],
      bonne: 1,
      explication: "On garde les nombres strictement plus grands que 0 : 0 n'en fait pas partie."
    }
  ]
});
