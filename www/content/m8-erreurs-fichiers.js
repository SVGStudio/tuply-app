/* Module 8 : Erreurs et fichiers */
TUPLY_MODULES.push({
  titre: "Erreurs et fichiers",
  sujet: "types d'erreurs, try, écrire et lire un fichier",
  lecons: [
    /* ------------------------------------------------------------------ */
    {
      id: "lire-erreurs",
      titre: "Comprendre un message d'erreur",
      duree: 6,
      notions: [],
      etapes: [
        {
          texte: "Tu as déjà croisé `NameError` et `SyntaxError`. Voici les autres erreurs les plus fréquentes.\n\n`TypeError` : on mélange des types qui ne vont pas ensemble.",
          code: py`print("Âge : " + 15)`
        },
        {
          texte: "`ValueError` : le type est bon, mais la valeur ne convient pas. Ici, \"douze\" ne peut pas devenir un nombre.",
          code: py`print(int("douze"))`
        },
        {
          texte: "`IndexError` : un indice trop grand. `KeyError` : une clé absente du dictionnaire. `ZeroDivisionError` : une division par zéro.",
          code: py`
            notes = [12, 15]
            print(notes[5])`,
          astuce: "Le message indique aussi la ligne de l'erreur. Commence toujours par la lire : elle dit presque tout."
        },
        {
          texte: "Vérifie.",
          quiz: {
            question: "Quelle erreur provoque print(10 / 0) ?",
            choix: ["ValueError", "ZeroDivisionError", "TypeError"],
            bonne: 1,
            explication: "On ne peut pas diviser par zéro : c'est une ZeroDivisionError.",
            aide: "Son nom dit exactement ce qui se passe."
          }
        }
      ],
      retenir: "Le type d'erreur dit ce qui ne va pas : TypeError, ValueError, IndexError, KeyError, ZeroDivisionError…",
      exercices: [
        {
          type: "qcm",
          question: "Quelle erreur provoque ce code ?",
          code: py`
            d = {"a": 1}
            print(d["b"])`,
          choix: ["IndexError", "KeyError", "NameError"],
          bonne: 1,
          explication: "La clé \"b\" n'existe pas dans le dictionnaire : KeyError."
        },
        {
          type: "code",
          consigne: "Corrige la TypeError : le programme doit afficher Score : 42.",
          depart: py`
            score = 42
            print("Score : " + score)`,
          attendu: "Score : 42",
          indices: ["On ne peut pas coller un texte et un nombre avec +.", "Utilise str(score), ou une virgule, ou une f-string."],
          solution: py`
            score = 42
            print("Score : " + str(score))`
        },
        {
          type: "code",
          consigne: "Corrige l'IndexError : le programme doit afficher le dernier élément, 30.",
          depart: py`
            l = [10, 20, 30]
            print(l[len(l)])`,
          attendu: "30",
          indices: ["Avec 3 éléments, les indices vont de 0 à 2.", "Le dernier est l[len(l) - 1], ou plus simplement l[-1]."],
          solution: py`
            l = [10, 20, 30]
            print(l[-1])`
        }
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "try-except",
      titre: "Gérer les erreurs avec try",
      duree: 7,
      notions: ["try", "except"],
      etapes: [
        {
          texte: "Parfois, une erreur peut arriver sans que ce soit un bug : une saisie invalide, un fichier absent… On peut alors la **rattraper** pour que le programme continue.\n\nOn met le code risqué dans `try:`, et ce qu'il faut faire en cas d'erreur dans `except:`.",
          code: py`
            texte = "douze"
            try:
                n = int(texte)
                print("Nombre :", n)
            except:
                print("Ce n'est pas un nombre")
            print("Le programme continue")`
        },
        {
          texte: "Il vaut mieux préciser **quelle** erreur on attend. Les autres erreurs (de vrais bugs) continueront de s'afficher.",
          code: py`
            def diviser(a, b):
                try:
                    return a / b
                except ZeroDivisionError:
                    return None

            print(diviser(10, 2))
            print(diviser(10, 0))`
        },
        {
          texte: "Dès qu'une erreur arrive dans le `try`, Python saute directement à `except` : la suite du `try` n'est pas exécutée.",
          code: py`
            try:
                print("A")
                print(1 / 0)
                print("B")
            except ZeroDivisionError:
                print("C")`,
          quiz: {
            question: "Que va afficher ce code ?",
            code: py`
              try:
                  x = int("7")
                  print(x + 1)
              except ValueError:
                  print("erreur")`,
            choix: ["8", "erreur", "7"],
            bonne: 0,
            explication: "\"7\" se convertit très bien : pas d'erreur, except n'est pas exécuté.",
            aide: "Est-ce que int(\"7\") provoque une erreur ?"
          }
        }
      ],
      retenir: "`try:` le code risqué, `except TypeErreur:` ce qu'on fait si cette erreur arrive.",
      exercices: [
        {
          type: "code",
          consigne: "Convertis saisie en nombre avec int. Si c'est impossible (ValueError), affiche Saisie invalide.",
          depart: py`
            saisie = "abc"
          `,
          attendu: "Saisie invalide",
          exige: ["try", "except"],
          indices: ["Mets int(saisie) dans un try:.", "except ValueError: puis print(\"Saisie invalide\")."],
          solution: py`
            saisie = "abc"
            try:
                n = int(saisie)
                print(n)
            except ValueError:
                print("Saisie invalide")`
        },
        {
          type: "trous",
          consigne: "Complète pour afficher Clé absente au lieu de planter.",
          code: py`
            stock = {"pommes": 3}
            ___:
                print(stock["kiwis"])
            except ___:
                print("Clé absente")`,
          reponses: ["try", "KeyError"],
          attendu: "Clé absente"
        },
        {
          type: "code",
          consigne: "Fais la somme des morceaux qui sont des nombres, en ignorant les autres avec try / except. Affiche la somme.",
          depart: py`
            morceaux = ["4", "x", "10", "trois", "6"]
            total = 0
          `,
          attendu: "20",
          exige: ["try", "except"],
          indices: ["Parcours la liste, et pour chaque morceau essaie total += int(m).", "Dans except ValueError:, écris continue pour passer au morceau suivant."],
          solution: py`
            morceaux = ["4", "x", "10", "trois", "6"]
            total = 0
            for m in morceaux:
                try:
                    total += int(m)
                except ValueError:
                    continue
            print(total)`
        }
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "ecrire-fichier",
      titre: "Écrire dans un fichier",
      duree: 7,
      notions: ["with", "as", "open", ".write"],
      etapes: [
        {
          texte: "Les variables disparaissent quand le programme s'arrête. Pour garder des données, on les écrit dans un **fichier**.\n\n`open(nom, \"w\")` ouvre un fichier en écriture (\"w\" pour *write*). `with … as f:` le ferme proprement à la fin du bloc.",
          code: py`
            with open("notes.txt", "w") as f:
                f.write("Bonjour fichier !")
            print("Fichier écrit")`
        },
        {
          texte: "`.write` n'ajoute pas de retour à la ligne : il faut écrire `\\n` (barre oblique inversée + n) là où on veut passer à la ligne.",
          code: py`
            with open("liste.txt", "w") as f:
                f.write("pain\n")
                f.write("lait\n")
            print("2 lignes écrites")`,
          sortie: false
        },
        {
          texte: "On écrit souvent le contenu d'une liste avec une boucle.",
          code: py`
            courses = ["pain", "lait", "œufs"]
            with open("courses.txt", "w") as f:
                for article in courses:
                    f.write(article + "\n")
            print("Liste sauvegardée")`,
          astuce: "Attention : \"w\" efface le fichier s'il existait déjà. Pour ajouter à la fin sans effacer, on utilise \"a\" (pour append).",
          quiz: {
            question: "Que fait open(\"journal.txt\", \"w\") si le fichier existe déjà ?",
            choix: ["Il ajoute à la fin", "Il efface son contenu", "Il provoque une erreur"],
            bonne: 1,
            explication: "Le mode \"w\" repart d'un fichier vide. Pour ajouter à la fin, c'est \"a\".",
            aide: "Relis l'astuce juste au-dessus."
          }
        }
      ],
      retenir: "`with open(nom, \"w\") as f:` puis `f.write(texte)`. Ajoute `\\n` pour passer à la ligne.",
      exercices: [
        {
          type: "code",
          consigne: "Écris Python est cool dans le fichier message.txt.",
          attendu: "",
          exige: ["open(", ".write("],
          tests: py`assert open("message.txt").read() == "Python est cool", "message.txt doit contenir exactement Python est cool."`,
          indices: ["with open(\"message.txt\", \"w\") as f:", "Puis, décalé : f.write(\"Python est cool\")."],
          solution: py`
            with open("message.txt", "w") as f:
                f.write("Python est cool")`
        },
        {
          type: "trous",
          consigne: "Complète pour écrire chaque prénom sur sa propre ligne dans prenoms.txt.",
          code: py`
            prenoms = ["Ana", "Bob"]
            with open("prenoms.txt", ___) as f:
                for p in prenoms:
                    f.write(p + ___)
            print("ok")`,
          reponses: [["\"w\"", "'w'"], ["\"\\n\"", "'\\n'"]],
          attendu: "ok"
        }
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "lire-fichier",
      titre: "Lire un fichier",
      duree: 7,
      notions: [".read"],
      etapes: [
        {
          texte: "Pour lire, on ouvre le fichier avec `\"r\"` (pour *read*), puis `.read()` donne tout son contenu sous forme de texte.",
          code: py`
            with open("bonjour.txt", "w") as f:
                f.write("Salut\nÇa va ?")

            with open("bonjour.txt", "r") as f:
                contenu = f.read()
            print(contenu)`
        },
        {
          texte: "On peut aussi parcourir un fichier **ligne par ligne** avec `for`. Chaque ligne garde son `\\n` à la fin : `.strip()` l'enlève.",
          code: py`
            with open("fruits.txt", "w") as f:
                f.write("pomme\nkiwi\nmangue\n")

            with open("fruits.txt", "r") as f:
                for ligne in f:
                    print("-", ligne.strip())`
        },
        {
          texte: "Ouvrir un fichier qui n'existe pas provoque une `FileNotFoundError`. On peut la rattraper avec `try`.",
          code: py`
            try:
                with open("absent.txt", "r") as f:
                    print(f.read())
            except FileNotFoundError:
                print("Fichier introuvable")`,
          quiz: {
            question: "Pourquoi utiliser .strip() sur chaque ligne lue ?",
            choix: ["Pour enlever le retour à la ligne à la fin", "Pour mettre en majuscules", "Pour fermer le fichier"],
            bonne: 0,
            explication: "Chaque ligne lue se termine par \\n : strip l'enlève (ainsi que les espaces au bord).",
            aide: "Que contient la fin de chaque ligne d'un fichier ?"
          }
        }
      ],
      retenir: "`with open(nom, \"r\") as f:` puis `f.read()`, ou `for ligne in f:` avec `ligne.strip()`.",
      exercices: [
        {
          type: "code",
          consigne: "Le fichier scores.txt contient un nombre par ligne. Lis-le et affiche la somme des nombres.",
          depart: py`
            with open("scores.txt", "w") as f:
                f.write("12\n7\n20\n")

            # À toi : lis scores.txt et affiche la somme
          `,
          attendu: "39",
          exige: ["for"],
          indices: ["Ouvre le fichier en \"r\", puis for ligne in f: total += int(ligne).", "int accepte le \\n en fin de ligne, mais tu peux aussi faire int(ligne.strip())."],
          solution: py`
            with open("scores.txt", "w") as f:
                f.write("12\n7\n20\n")

            total = 0
            with open("scores.txt", "r") as f:
                for ligne in f:
                    total += int(ligne.strip())
            print(total)`
        },
        {
          type: "ordre",
          consigne: "Remets les lignes dans l'ordre : on écrit Coucou dans note.txt, puis on le relit et on l'affiche.",
          lignes: ["with open(\"note.txt\", \"w\") as f:", "    f.write(\"Coucou\")", "with open(\"note.txt\", \"r\") as f:", "    texte = f.read()", "print(texte)"],
          attendu: "Coucou"
        },
        {
          type: "code",
          consigne: "Lis le fichier villes.txt et compte combien de villes il contient (une par ligne). Affiche ce nombre.",
          depart: py`
            with open("villes.txt", "w") as f:
                f.write("Paris\nLyon\nLille\nNantes\n")

          `,
          attendu: "4",
          indices: ["Parcours le fichier ligne par ligne et ajoute 1 à un compteur.", "Ou bien : len(f.read().split())."],
          solution: py`
            with open("villes.txt", "w") as f:
                f.write("Paris\nLyon\nLille\nNantes\n")

            n = 0
            with open("villes.txt", "r") as f:
                for ligne in f:
                    n += 1
            print(n)`
        }
      ]
    }
  ],

  defis: [
    {
      id: "d-lire-erreurs-1", lecon: "lire-erreurs", genre: "predire", type: "qcm",
      question: "Quelle erreur provoque ce code ?",
      code: py`print(len(42))`,
      choix: ["TypeError", "ValueError", "NameError"],
      bonne: 0,
      explication: "len ne marche pas sur un nombre : c'est une erreur de type."
    },
    {
      id: "d-try-1", lecon: "try-except", genre: "predire", type: "qcm",
      question: "Que va afficher ce code ?",
      code: py`
        try:
            print("début")
            x = [1, 2][5]
            print("milieu")
        except IndexError:
            print("oups")
        print("fin")`,
      choix: ["début, oups, fin", "début, milieu, fin", "oups, fin"],
      bonne: 0,
      explication: "début s'affiche, puis l'erreur saute directement à except : milieu n'est jamais affiché."
    },
    {
      id: "d-try-2", lecon: "try-except", genre: "bug", type: "code",
      consigne: "Corrige le bug : le programme doit afficher Division impossible, sans planter.",
      depart: py`
        try:
            print(5 / 0)
        except ValueError:
            print("Division impossible")`,
      attendu: "Division impossible",
      indices: ["Ce n'est pas une ValueError qui arrive ici.", "Une division par zéro, c'est ZeroDivisionError."],
      solution: py`
        try:
            print(5 / 0)
        except ZeroDivisionError:
            print("Division impossible")`
    },
    {
      id: "d-fichier-1", lecon: "lire-fichier", genre: "bug", type: "code",
      consigne: "Corrige le bug : on veut lire le fichier et afficher Bonjour.",
      depart: py`
        with open("salut.txt", "w") as f:
            f.write("Bonjour")

        with open("salut.txt", "w") as f:
            print(f.read())`,
      attendu: "Bonjour",
      indices: ["Le deuxième open est en mode écriture.", "Pour lire, il faut \"r\"."],
      solution: py`
        with open("salut.txt", "w") as f:
            f.write("Bonjour")

        with open("salut.txt", "r") as f:
            print(f.read())`
    },
    {
      id: "d-lire-erreurs-2",
      lecon: "lire-erreurs",
      genre: "predire",
      type: "qcm",
      question: "Quelle erreur provoque ce code ?",
      code: "nombres = [1, 2, 3]\nprint(nombres[3])",
      choix: ["IndexError", "NameError", "TypeError"],
      bonne: 0,
      explication: "La liste a 3 éléments, aux indices 0, 1 et 2 : l'indice 3 n'existe pas."
    },
    {
      id: "d-ecrire-1",
      lecon: "ecrire-fichier",
      genre: "predire",
      type: "qcm",
      question: "Après ce code, combien de lignes contient le fichier courses.txt ?",
      code: "with open(\"courses.txt\", \"w\") as f:\n    f.write(\"pain\\n\")\n    f.write(\"lait\\n\")\n    f.write(\"oeufs\\n\")",
      choix: ["1", "3", "0"],
      bonne: 1,
      explication: "Chaque write se termine par \\n, le retour à la ligne : 3 lignes."
    },
    {
      id: "d-ecrire-2",
      lecon: "ecrire-fichier",
      genre: "predire",
      type: "qcm",
      question: "Que contient le fichier note.txt à la fin ?",
      code: "with open(\"note.txt\", \"w\") as f:\n    f.write(\"A\")\n\nwith open(\"note.txt\", \"w\") as f:\n    f.write(\"B\")",
      choix: ["AB", "B", "A"],
      bonne: 1,
      explication: "Le mode \"w\" efface le fichier à chaque ouverture : il ne reste que B."
    },
    {
      id: "d-fichier-2",
      lecon: "lire-fichier",
      genre: "predire",
      type: "qcm",
      question: "Que va afficher ce code ?",
      code: "with open(\"nombres.txt\", \"w\") as f:\n    f.write(\"5\\n8\\n\")\n\nn = 0\nwith open(\"nombres.txt\", \"r\") as f:\n    for ligne in f:\n        n += int(ligne)\nprint(n)",
      choix: ["58", "13", "2"],
      bonne: 1,
      explication: "On lit les lignes 5 et 8, on les convertit en nombres et on les additionne : 13."
    }
  ]
});
