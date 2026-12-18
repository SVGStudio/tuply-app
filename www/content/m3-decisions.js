/* Module 3 : Décisions */
TUPLY_MODULES.push({
  titre: "Décisions",
  sujet: "comparaisons, if, else, elif, and, or, not, in",
  lecons: [
    /* ------------------------------------------------------------------ */
    {
      id: "comparaisons",
      titre: "Comparer des valeurs",
      duree: 6,
      notions: ["==", "!=", "<", ">", "<=", ">=", "True", "False"],
      etapes: [
        {
          texte: "Une **comparaison** pose une question à Python. Il répond `True` (vrai) ou `False` (faux).",
          code: py`
            print(5 > 3)
            print(2 > 10)`
        },
        {
          texte: "Les comparaisons :\n• `==` égal (deux signes =, car un seul sert à ranger une valeur)\n• `!=` différent\n• `<` plus petit, `>` plus grand\n• `<=` plus petit ou égal, `>=` plus grand ou égal",
          code: py`
            age = 15
            print(age == 15)
            print(age != 15)
            print(age >= 18)`
        },
        {
          texte: "On peut aussi comparer des textes. Majuscules et minuscules comptent.",
          code: py`
            print("chat" == "chat")
            print("Chat" == "chat")`,
          quiz: {
            question: "Que va afficher print(10 <= 10) ?",
            choix: ["True", "False", "Une erreur"],
            bonne: 0,
            explication: "<= veut dire « plus petit OU égal » : 10 est égal à 10.",
            aide: "Le signe <= accepte aussi l'égalité."
          }
        }
      ],
      retenir: "`==` compare, `=` range. Une comparaison vaut `True` ou `False`.",
      exercices: [
        {
          type: "code",
          consigne: "Affiche si note est supérieure ou égale à 10 (le programme doit afficher True).",
          depart: py`
            note = 12
          `,
          attendu: "True",
          exige: [">="],
          indices: ["« Supérieur ou égal » s'écrit >=.", "print(note >= 10)"],
          solution: py`
            note = 12
            print(note >= 10)`
        },
        {
          type: "qcm",
          question: "Quelle ligne vérifie que mot vaut \"oui\" ?",
          choix: ["mot = \"oui\"", "mot == \"oui\"", "mot != \"oui\""],
          bonne: 1,
          explication: "== compare. Un seul = rangerait \"oui\" dans mot au lieu de comparer."
        },
        {
          type: "trous",
          consigne: "Complète pour afficher True si a est différent de b.",
          code: py`
            a = 4
            b = 7
            print(a ___ b)`,
          reponses: ["!="],
          attendu: "True"
        }
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "if-else",
      titre: "Si… sinon",
      duree: 7,
      notions: ["if", "else"],
      etapes: [
        {
          texte: "`if` (« si ») exécute des lignes **seulement si** une condition est vraie.\n\nLa ligne du `if` finit par **deux-points** `:`, et les lignes qui en dépendent sont **décalées** de 4 espaces.",
          code: py`
            temperature = 30
            if temperature > 25:
                print("Il fait chaud !")
            print("Fin du programme")`
        },
        {
          texte: "Le décalage (on dit **l'indentation**) est très important : c'est lui qui dit à Python quelles lignes sont dans le `if`.\n\nIci la condition est fausse : la ligne décalée est sautée, mais la dernière s'exécute quand même.",
          code: py`
            temperature = 10
            if temperature > 25:
                print("Il fait chaud !")
            print("Fin du programme")`
        },
        {
          texte: "`else` (« sinon ») donne ce qu'il faut faire quand la condition est fausse. Il se place au même niveau que `if`, avec ses deux-points.",
          code: py`
            age = 14
            if age >= 18:
                print("Tu es majeur")
            else:
                print("Tu es mineur")`,
          astuce: "Dans l'éditeur, la touche Tab ajoute les 4 espaces du décalage."
        },
        {
          texte: "Vérifie.",
          quiz: {
            question: "Que va afficher ce code ?",
            code: py`
              x = 3
              if x > 5:
                  print("A")
              print("B")`,
            choix: ["A puis B", "B", "Rien"],
            bonne: 1,
            explication: "3 n'est pas plus grand que 5 : print(\"A\") est sauté. print(\"B\") n'est pas décalé, il s'exécute toujours.",
            aide: "Regarde quelle ligne est décalée sous le if, et laquelle ne l'est pas."
          }
        }
      ],
      retenir: "`if condition:` puis des lignes décalées. `else:` pour le cas contraire.",
      exercices: [
        {
          type: "code",
          consigne: "Si points est supérieur à 100, affiche Gagné. Sinon, affiche Perdu.",
          depart: py`
            points = 120
          `,
          attendu: "Gagné",
          exige: ["if", "else"],
          indices: ["if points > 100: puis, décalé, print(\"Gagné\").", "En dessous, else: puis, décalé, print(\"Perdu\")."],
          solution: py`
            points = 120
            if points > 100:
                print("Gagné")
            else:
                print("Perdu")`
        },
        {
          type: "ordre",
          consigne: "Remets les lignes dans l'ordre : si le stock vaut 0, on affiche Rupture, sinon En stock.",
          lignes: ["stock = 0", "if stock == 0:", "    print(\"Rupture\")", "else:", "    print(\"En stock\")"],
          indices: ["On crée d'abord la variable, puis le if, puis ce qu'il faut faire, puis le else."]
        },
        {
          type: "code",
          consigne: "Corrige le bug d'indentation : le programme doit afficher Bravo puis Fin.",
          depart: py`
            note = 15
            if note >= 10:
            print("Bravo")
            print("Fin")`,
          attendu: "Bravo\nFin",
          indices: ["La ligne qui dépend du if doit être décalée.", "Ajoute 4 espaces devant print(\"Bravo\")."],
          solution: py`
            note = 15
            if note >= 10:
                print("Bravo")
            print("Fin")`
        },
        {
          type: "qcm",
          question: "Qu'est-ce qui manque dans ce code ?",
          code: py`
            if age > 12
                print("Ado")`,
          choix: ["Les deux-points à la fin du if", "Des guillemets autour de age", "Un else"],
          bonne: 0,
          explication: "La ligne du if doit finir par deux-points : if age > 12:"
        }
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "elif",
      titre: "Plusieurs cas avec elif",
      duree: 7,
      notions: ["elif"],
      etapes: [
        {
          texte: "Quand il y a plus de deux cas, on ajoute des `elif` (contraction de « else if », « sinon si »).",
          code: py`
            note = 14
            if note >= 16:
                print("Très bien")
            elif note >= 12:
                print("Bien")
            elif note >= 10:
                print("Passable")
            else:
                print("Insuffisant")`
        },
        {
          texte: "Python teste les conditions **dans l'ordre**, et s'arrête à la **première** qui est vraie. Les suivantes ne sont même pas regardées.\n\nIci, 14 >= 12 est vrai : il affiche « Bien » et ignore le reste, même si 14 >= 10 est vrai aussi.",
          code: py`
            n = 50
            if n > 10:
                print("plus de 10")
            elif n > 40:
                print("plus de 40")`
        },
        {
          texte: "L'ordre des conditions compte donc beaucoup. Vérifie.",
          quiz: {
            question: "Que va afficher ce code ?",
            code: py`
              x = 7
              if x > 5:
                  print("A")
              elif x > 3:
                  print("B")
              else:
                  print("C")`,
            choix: ["A", "A puis B", "B"],
            bonne: 0,
            explication: "x > 5 est vrai : Python affiche A et s'arrête là.",
            aide: "Seule la première condition vraie est exécutée."
          }
        }
      ],
      retenir: "`if` / `elif` / `else` : seule la première condition vraie est exécutée.",
      exercices: [
        {
          type: "code",
          consigne: "Selon temperature : au-dessus de 25, affiche Chaud. Au-dessus de 15, affiche Doux. Sinon, affiche Froid.",
          depart: py`
            temperature = 18
          `,
          attendu: "Doux",
          exige: ["if", "elif", "else"],
          indices: ["Commence par le cas le plus chaud : if temperature > 25:", "Puis elif temperature > 15: et enfin else:."],
          solution: py`
            temperature = 18
            if temperature > 25:
                print("Chaud")
            elif temperature > 15:
                print("Doux")
            else:
                print("Froid")`
        },
        {
          type: "code",
          consigne: "Corrige le bug : avec 95 points, on doit obtenir Or (au moins 90 : Or, au moins 50 : Argent, sinon : Bronze).",
          depart: py`
            points = 95
            if points >= 50:
                print("Argent")
            elif points >= 90:
                print("Or")
            else:
                print("Bronze")`,
          attendu: "Or",
          indices: ["95 >= 50 est vrai, donc Python s'arrête au premier cas.", "Teste d'abord points >= 90, puis points >= 50."],
          solution: py`
            points = 95
            if points >= 90:
                print("Or")
            elif points >= 50:
                print("Argent")
            else:
                print("Bronze")`
        },
        {
          type: "trous",
          consigne: "Complète pour afficher Ado quand age vaut 14.",
          code: py`
            age = 14
            if age < 12:
                print("Enfant")
            ___ age < 18:
                print("Ado")
            ___:
                print("Adulte")`,
          reponses: ["elif", "else"],
          attendu: "Ado"
        }
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "logique",
      titre: "Combiner avec and, or, not",
      duree: 7,
      notions: ["and", "or", "not"],
      etapes: [
        {
          texte: "`and` (« et ») : vrai seulement si **les deux** conditions sont vraies.",
          code: py`
            age = 16
            billet = True
            if age >= 12 and billet:
                print("Tu peux entrer")`
        },
        {
          texte: "`or` (« ou ») : vrai si **au moins une** des conditions est vraie.",
          code: py`
            jour = "samedi"
            if jour == "samedi" or jour == "dimanche":
                print("C'est le week-end")`
        },
        {
          texte: "`not` (« non ») inverse : `not True` vaut `False`.",
          code: py`
            pluie = False
            if not pluie:
                print("On sort !")`,
          astuce: "Avec or, il faut répéter la comparaison : jour == \"samedi\" or jour == \"dimanche\", et pas jour == \"samedi\" or \"dimanche\"."
        },
        {
          texte: "Vérifie.",
          quiz: {
            question: "Que vaut 5 > 3 and 2 > 4 ?",
            choix: ["True", "False"],
            bonne: 1,
            explication: "5 > 3 est vrai mais 2 > 4 est faux : avec and, il faut que les deux soient vrais.",
            aide: "and exige que les deux côtés soient vrais."
          }
        }
      ],
      retenir: "`and` : les deux. `or` : au moins un. `not` : l'inverse.",
      exercices: [
        {
          type: "code",
          consigne: "Affiche Accès autorisé si age est au moins 13 ET que parent vaut True. Sinon, affiche Accès refusé.",
          depart: py`
            age = 14
            parent = True
          `,
          attendu: "Accès autorisé",
          exige: ["and"],
          indices: ["if age >= 13 and parent:", "Puis else: print(\"Accès refusé\")."],
          solution: py`
            age = 14
            parent = True
            if age >= 13 and parent:
                print("Accès autorisé")
            else:
                print("Accès refusé")`
        },
        {
          type: "trous",
          consigne: "Complète pour afficher Gratuit si l'âge est inférieur à 4 OU supérieur à 80.",
          code: py`
            age = 85
            if age < 4 ___ age > 80:
                print("Gratuit")`,
          reponses: ["or"],
          attendu: "Gratuit"
        },
        {
          type: "qcm",
          question: "Que va afficher ce code ?",
          code: py`
            connecte = False
            if not connecte:
                print("Connecte-toi")
            else:
                print("Bienvenue")`,
          choix: ["Connecte-toi", "Bienvenue", "Rien"],
          bonne: 0,
          explication: "connecte vaut False, donc not connecte vaut True : la première branche s'exécute."
        },
        {
          type: "code",
          consigne: "Corrige le bug : avec couleur = \"bleu\", rien ne doit s'afficher.",
          depart: py`
            couleur = "bleu"
            if couleur == "rouge" or "vert":
                print("Couleur de Noël")`,
          attendu: "",
          indices: ["Après or, \"vert\" tout seul est toujours considéré comme vrai.", "Il faut répéter la comparaison : couleur == \"rouge\" or couleur == \"vert\"."],
          solution: py`
            couleur = "bleu"
            if couleur == "rouge" or couleur == "vert":
                print("Couleur de Noël")`
        }
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "in-texte",
      titre: "Chercher dans un texte avec in",
      duree: 5,
      notions: ["in"],
      etapes: [
        {
          texte: "`in` vérifie si un morceau de texte se trouve **dans** un autre. Le résultat est `True` ou `False`.",
          code: py`
            phrase = "J'adore Python"
            print("Python" in phrase)
            print("Java" in phrase)`
        },
        {
          texte: "C'est très pratique dans un `if`. Et `not in` vérifie l'inverse.",
          code: py`
            email = "lina@mail.fr"
            if "@" in email:
                print("Adresse valide")
            if " " not in email:
                print("Pas d'espace, parfait")`,
          quiz: {
            question: "Que vaut \"a\" in \"Bonjour\" ?",
            choix: ["True", "False"],
            bonne: 1,
            explication: "Il n'y a pas de a dans Bonjour.",
            aide: "Cherche la lettre a dans B-o-n-j-o-u-r."
          }
        }
      ],
      retenir: "`morceau in texte` vaut `True` si le morceau est dans le texte.",
      exercices: [
        {
          type: "code",
          consigne: "Si le mot secret contient la lettre z, affiche Il y a un z. Sinon, affiche Pas de z.",
          depart: py`
            secret = "zèbre"
          `,
          attendu: "Il y a un z",
          exige: ["in"],
          indices: ["if \"z\" in secret:", "Puis else: print(\"Pas de z\")."],
          solution: py`
            secret = "zèbre"
            if "z" in secret:
                print("Il y a un z")
            else:
                print("Pas de z")`
        },
        {
          type: "trous",
          consigne: "Complète pour afficher Mot de passe trop simple si le mot de passe contient 123.",
          code: py`
            mdp = "abc123"
            if "123" ___ mdp:
                print("Mot de passe trop simple")`,
          reponses: ["in"],
          attendu: "Mot de passe trop simple"
        },
        {
          type: "qcm",
          question: "Que va afficher ce code ?",
          code: py`print("thon" in "Python")`,
          choix: ["True", "False"],
          bonne: 0,
          explication: "« thon » est bien dans Py-thon."
        }
      ]
    }
  ],

  defis: [
    {
      id: "d-comparaisons-1", lecon: "comparaisons", genre: "predire", type: "qcm",
      question: "Que va afficher ce code ?",
      code: py`print(3 == 3.0)`,
      choix: ["True", "False", "Une erreur"],
      bonne: 0,
      explication: "3 et 3.0 ont la même valeur : la comparaison est vraie."
    },
    {
      id: "d-if-1", lecon: "if-else", genre: "predire", type: "qcm",
      question: "Que va afficher ce code ?",
      code: py`
        x = 10
        if x > 5:
            print("grand")
        else:
            print("petit")
        print("fin")`,
      choix: ["grand puis fin", "grand", "petit puis fin"],
      bonne: 0,
      explication: "x > 5 est vrai : on affiche grand. Puis print(\"fin\"), qui n'est pas décalé, s'exécute toujours."
    },
    {
      id: "d-if-2", lecon: "if-else", genre: "bug", type: "code",
      consigne: "Corrige le bug : ce code doit afficher Égalité.",
      depart: py`
        a = 5
        b = 5
        if a = b:
            print("Égalité")`,
      attendu: "Égalité",
      indices: ["Pour comparer, il faut deux signes =.", "if a == b:"],
      solution: py`
        a = 5
        b = 5
        if a == b:
            print("Égalité")`
    },
    {
      id: "d-elif-1", lecon: "elif", genre: "predire", type: "qcm",
      question: "Que va afficher ce code ?",
      code: py`
        n = 0
        if n > 0:
            print("positif")
        elif n < 0:
            print("négatif")
        else:
            print("zéro")`,
      choix: ["positif", "négatif", "zéro"],
      bonne: 2,
      explication: "0 n'est ni plus grand ni plus petit que 0 : on arrive au else."
    },
    {
      id: "d-logique-1", lecon: "logique", genre: "predire", type: "qcm",
      question: "Que va afficher ce code ?",
      code: py`print(not (3 > 1 or 2 > 5))`,
      choix: ["True", "False"],
      bonne: 1,
      explication: "3 > 1 est vrai, donc le or est vrai. not inverse : False."
    },
    {
      id: "d-logique-2", lecon: "logique", genre: "bug", type: "code",
      consigne: "Corrige le bug : on veut afficher OK seulement si x est entre 1 et 10 (inclus). Avec x = 15, rien ne doit s'afficher.",
      depart: py`
        x = 15
        if x >= 1 or x <= 10:
            print("OK")`,
      attendu: "",
      exige: ["and"],
      indices: ["Avec or, une seule condition vraie suffit : 15 >= 1 est vrai.", "Il faut que les deux soient vraies : remplace or par and."],
      solution: py`
        x = 15
        if x >= 1 and x <= 10:
            print("OK")`
    },
    {
      id: "d-in-1", lecon: "in-texte", genre: "predire", type: "qcm",
      question: "Que va afficher ce code ?",
      code: py`print("P" in "python")`,
      choix: ["True", "False"],
      bonne: 1,
      explication: "Majuscules et minuscules comptent : il n'y a pas de P majuscule dans python."
    },
    {
      id: "d-comparaisons-2",
      lecon: "comparaisons",
      genre: "predire",
      type: "qcm",
      question: "Que va afficher ce code ?",
      code: "print(7 != 7)",
      choix: ["True", "False", "7"],
      bonne: 1,
      explication: "!= veut dire « différent de ». 7 n'est pas différent de 7, donc False."
    },
    {
      id: "d-comparaisons-3",
      lecon: "comparaisons",
      genre: "predire",
      type: "qcm",
      question: "Que va afficher ce code ?",
      code: "age = 15\nprint(age >= 15)",
      choix: ["True", "False", "15"],
      bonne: 0,
      explication: ">= veut dire « supérieur ou égal ». 15 est égal à 15, donc True."
    },
    {
      id: "d-if-3",
      lecon: "if-else",
      genre: "bug",
      type: "code",
      consigne: "Corrige le bug : avec 25 degrés, ce code doit afficher Il fait chaud.",
      depart: "temp = 25\nif temp > 20\n    print(\"Il fait chaud\")",
      attendu: "Il fait chaud",
      indices: ["Exécute le code : la ligne du if est incomplète.", "Une ligne if se termine par deux-points : if temp > 20:"],
      solution: "temp = 25\nif temp > 20:\n    print(\"Il fait chaud\")"
    },
    {
      id: "d-elif-2",
      lecon: "elif",
      genre: "bug",
      type: "code",
      consigne: "Corrige le bug : avec une note de 15, ce code doit afficher Bien.",
      depart: "note = 15\nif note >= 10:\n    print(\"Passable\")\nelif note >= 14:\n    print(\"Bien\")",
      attendu: "Bien",
      indices: ["Python s'arrête à la première condition vraie. 15 >= 10 est déjà vrai.", "Teste d'abord note >= 14, puis note >= 10 dans le elif."],
      solution: "note = 15\nif note >= 14:\n    print(\"Bien\")\nelif note >= 10:\n    print(\"Passable\")"
    },
    {
      id: "d-elif-3",
      lecon: "elif",
      genre: "predire",
      type: "qcm",
      question: "Que va afficher ce code ?",
      code: "x = 7\nif x > 10:\n    print(\"A\")\nelif x > 5:\n    print(\"B\")\nelif x > 0:\n    print(\"C\")",
      choix: ["C", "B puis C", "B"],
      bonne: 2,
      explication: "x > 5 est la première condition vraie : on affiche B, et les elif suivants sont ignorés."
    },
    {
      id: "d-logique-3",
      lecon: "logique",
      genre: "predire",
      type: "qcm",
      question: "Que va afficher ce code ?",
      code: "print(True and not False)",
      choix: ["False", "True", "Erreur"],
      bonne: 1,
      explication: "not False vaut True, et True and True vaut True."
    },
    {
      id: "d-in-2",
      lecon: "in-texte",
      genre: "bug",
      type: "code",
      consigne: "Corrige le bug : le programme doit afficher Il y a un a.",
      depart: "mot = \"chat\"\nif mot in \"a\":\n    print(\"Il y a un a\")",
      attendu: "Il y a un a",
      indices: ["On cherche le petit texte dans le grand : l'ordre compte.", "Écris if \"a\" in mot:"],
      solution: "mot = \"chat\"\nif \"a\" in mot:\n    print(\"Il y a un a\")"
    },
    {
      id: "d-in-3",
      lecon: "in-texte",
      genre: "predire",
      type: "qcm",
      question: "Que va afficher ce code ?",
      code: "print(\"thon\" in \"Python\" and \"y\" in \"Python\")",
      choix: ["False", "True", "Erreur"],
      bonne: 1,
      explication: "« thon » et « y » sont tous les deux dans « Python » : True and True donne True."
    }
  ]
});
