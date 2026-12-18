/* Module 2 : Textes et types */
TUPLY_MODULES.push({
  titre: "Textes et types",
  sujet: "textes, f-strings, types, méthodes, indices",
  lecons: [
    /* ------------------------------------------------------------------ */
    {
      id: "textes",
      titre: "Assembler des textes",
      duree: 6,
      notions: ["len"],
      etapes: [
        {
          texte: "Avec des textes, `+` **colle** deux textes bout à bout. Attention : il n'ajoute pas d'espace tout seul.",
          code: py`
            prenom = "Lina"
            print("Salut " + prenom)
            print("Salut" + prenom)`
        },
        {
          texte: "`*` **répète** un texte un certain nombre de fois.",
          code: py`
            print("ha" * 3)
            print("-" * 20)`
        },
        {
          texte: "`len` donne la **longueur** d'un texte : son nombre de caractères. Les espaces comptent aussi.",
          code: py`
            print(len("Python"))
            print(len("Bonne nuit"))`
        },
        {
          texte: "Vérifie.",
          quiz: {
            question: "Que va afficher ce code ?",
            code: py`print("ab" + "cd" * 2)`,
            choix: ["abcdcd", "abcdabcd", "abcd2"],
            bonne: 0,
            explication: "Comme en maths, * passe avant + : \"cd\" * 2 donne \"cdcd\", puis on colle \"ab\" devant.",
            aide: "La répétition (*) se fait avant le collage (+)."
          }
        }
      ],
      retenir: "`+` colle des textes, `*` les répète, `len(texte)` compte les caractères.",
      exercices: [
        {
          type: "code",
          consigne: "Avec les variables prenom et nom, affiche Ada Lovelace (avec un espace au milieu), en utilisant +.",
          depart: py`
            prenom = "Ada"
            nom = "Lovelace"
          `,
          attendu: "Ada Lovelace",
          exige: ["+"],
          indices: ["Colle prenom, un espace \" \", puis nom.", "print(prenom + \" \" + nom)"],
          solution: py`
            prenom = "Ada"
            nom = "Lovelace"
            print(prenom + " " + nom)`
        },
        {
          type: "trous",
          consigne: "Complète pour afficher une ligne de 10 étoiles : **********",
          code: py`print("*" ___ 10)`,
          reponses: ["*"],
          attendu: "**********"
        },
        {
          type: "code",
          consigne: "Affiche la longueur du mot anticonstitutionnellement, sans compter toi-même.",
          attendu: "25",
          exige: ["len"],
          indices: ["La fonction len compte les caractères.", "print(len(\"anticonstitutionnellement\"))"],
          solution: py`print(len("anticonstitutionnellement"))`
        },
        {
          type: "qcm",
          question: "Que va afficher ce code ?",
          code: py`print(len("a b"))`,
          choix: ["2", "3", "a b"],
          bonne: 1,
          explication: "L'espace est un caractère comme les autres : a, espace, b, ça fait 3."
        }
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "fstrings",
      titre: "Insérer des valeurs dans un texte",
      duree: 6,
      notions: ["f-string"],
      etapes: [
        {
          texte: "Une **f-string** est un texte précédé de la lettre `f`. Dedans, tout ce qui est entre accolades `{ }` est remplacé par sa valeur.",
          code: py`
            prenom = "Tom"
            print(f"Bonjour {prenom} !")`
        },
        {
          texte: "On peut mettre plusieurs variables, et même des calculs, entre les accolades.",
          code: py`
            article = "cahier"
            prix = 3
            print(f"Un {article} coûte {prix} €, trois coûtent {prix * 3} €.")`
        },
        {
          texte: "Sans le `f` devant, les accolades restent telles quelles : c'est un oubli fréquent.",
          code: py`
            age = 12
            print("J'ai {age} ans")
            print(f"J'ai {age} ans")`,
          quiz: {
            question: "Que va afficher ce code ?",
            code: py`
              n = 4
              print(f"{n} + {n} = {n + n}")`,
            choix: ["n + n = n + n", "4 + 4 = 8", "{n} + {n} = {n + n}"],
            bonne: 1,
            explication: "Chaque paire d'accolades est remplacée par la valeur de ce qu'elle contient.",
            aide: "Le f devant le texte active le remplacement des accolades."
          }
        }
      ],
      retenir: "`f\"Bonjour {nom}\"` : les accolades sont remplacées par la valeur de ce qu'elles contiennent.",
      exercices: [
        {
          type: "code",
          consigne: "Avec une f-string, affiche : Lina a 16 ans",
          depart: py`
            prenom = "Lina"
            age = 16
          `,
          attendu: "Lina a 16 ans",
          exige: ["f\""],
          indices: ["Commence par print(f\"…\").", "print(f\"{prenom} a {age} ans\")"],
          solution: py`
            prenom = "Lina"
            age = 16
            print(f"{prenom} a {age} ans")`
        },
        {
          type: "trous",
          consigne: "Complète pour afficher : Total : 45 €",
          code: py`
            prix = 15
            print(___"Total : {prix * ___} €")`,
          reponses: ["f", "3"],
          attendu: "Total : 45 €"
        },
        {
          type: "code",
          consigne: "Corrige le bug : ce code doit afficher Score : 120",
          depart: py`
            score = 120
            print("Score : {score}")`,
          attendu: "Score : 120",
          indices: ["Les accolades ne sont pas remplacées : il manque quelque chose devant le texte.", "Ajoute un f juste avant le premier guillemet."],
          solution: py`
            score = 120
            print(f"Score : {score}")`
        }
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "types",
      titre: "Les types de valeurs",
      duree: 7,
      notions: ["type", "int", "str", "float", "round"],
      etapes: [
        {
          texte: "Chaque valeur a un **type** :\n• `int` : un nombre entier, comme 42\n• `float` : un nombre à virgule, comme 3.5\n• `str` : un texte, comme \"bonjour\"\n\n`type(valeur)` te dit lequel.",
          code: py`
            print(type(42))
            print(type(3.5))
            print(type("bonjour"))`
        },
        {
          texte: "Attention : `\"5\"` entre guillemets est un **texte**, pas un nombre. On ne peut pas additionner un texte et un nombre.",
          code: py`print("5" + 3)`
        },
        {
          texte: "On **convertit** avec `int()`, `float()` et `str()` :\n• `int(\"5\")` transforme le texte \"5\" en nombre 5\n• `str(5)` transforme le nombre 5 en texte \"5\"",
          code: py`
            print(int("5") + 3)
            print("5" + str(3))`
        },
        {
          texte: "Et pour arrondir un nombre à virgule : `round(nombre, chiffres)`.",
          code: py`
            print(round(3.14159, 2))
            print(round(7.6))`,
          quiz: {
            question: "Que va afficher print(\"2\" + \"2\") ?",
            choix: ["4", "22", "Une erreur"],
            bonne: 1,
            explication: "Ce sont deux textes : + les colle, ce qui donne \"22\".",
            aide: "Regarde les guillemets : ce sont des textes ou des nombres ?"
          }
        }
      ],
      retenir: "`int`, `float` et `str` sont des types. `int()`, `float()` et `str()` convertissent une valeur d'un type à l'autre.",
      exercices: [
        {
          type: "code",
          consigne: "Corrige le bug : on veut afficher 15 (10 + 5) alors que nombre contient le texte \"10\".",
          depart: py`
            nombre = "10"
            print(nombre + 5)`,
          attendu: "15",
          exige: ["int("],
          indices: ["nombre est un texte : il faut le convertir en entier.", "print(int(nombre) + 5)"],
          solution: py`
            nombre = "10"
            print(int(nombre) + 5)`
        },
        {
          type: "qcm",
          question: "Quel est le type de 7.0 ?",
          choix: ["int", "float", "str"],
          bonne: 1,
          explication: "Avec un point, c'est un nombre à virgule : un float, même si la partie après la virgule vaut 0."
        },
        {
          type: "trous",
          consigne: "Complète pour afficher Niveau 3 en collant un texte et un nombre avec +.",
          code: py`
            niveau = 3
            print("Niveau " + ___(niveau))`,
          reponses: ["str"],
          attendu: "Niveau 3"
        },
        {
          type: "code",
          consigne: "Affiche 22 divisé par 7, arrondi à 2 chiffres après la virgule.",
          attendu: "3.14",
          exige: ["round"],
          indices: ["Le calcul, c'est 22 / 7.", "print(round(22 / 7, 2))"],
          solution: py`print(round(22 / 7, 2))`
        }
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "methodes-texte",
      titre: "Transformer un texte",
      duree: 6,
      notions: [".upper", ".lower", ".replace", ".strip", ".count"],
      etapes: [
        {
          texte: "Un texte a des **méthodes** : des actions qu'on lui applique avec un point. `.upper()` met tout en majuscules, `.lower()` tout en minuscules.",
          code: py`
            mot = "Python"
            print(mot.upper())
            print(mot.lower())`
        },
        {
          texte: "`.replace(ancien, nouveau)` remplace un morceau de texte par un autre.",
          code: py`
            phrase = "J'aime le thé"
            print(phrase.replace("thé", "chocolat"))`
        },
        {
          texte: "`.strip()` enlève les espaces au début et à la fin. `.count(morceau)` compte combien de fois un morceau apparaît.",
          code: py`
            saisie = "   bonjour   "
            print(saisie.strip())
            print("banane".count("a"))`,
          astuce: "Ces méthodes ne modifient pas la variable : elles donnent un nouveau texte. Pour le garder, range-le : mot = mot.upper()."
        },
        {
          texte: "Vérifie.",
          quiz: {
            question: "Que va afficher ce code ?",
            code: py`
              s = "Salut"
              s.upper()
              print(s)`,
            choix: ["SALUT", "Salut", "Une erreur"],
            bonne: 1,
            explication: "s.upper() crée un nouveau texte, mais on ne le range nulle part : s n'a pas changé.",
            aide: "Relis l'astuce : une méthode de texte ne modifie pas la variable."
          }
        }
      ],
      retenir: "`texte.upper()`, `.lower()`, `.replace(a, b)`, `.strip()`, `.count(x)` donnent un nouveau texte (ou un nombre).",
      exercices: [
        {
          type: "code",
          consigne: "Affiche le contenu de cri en majuscules.",
          depart: py`
            cri = "on a gagné"
          `,
          attendu: "ON A GAGNÉ",
          exige: [".upper("],
          indices: ["Utilise la méthode .upper().", "print(cri.upper())"],
          solution: py`
            cri = "on a gagné"
            print(cri.upper())`
        },
        {
          type: "trous",
          consigne: "Complète pour afficher : Bonjour Python",
          code: py`
            message = "Bonjour Java"
            print(message.___("Java", "Python"))`,
          reponses: ["replace"],
          attendu: "Bonjour Python"
        },
        {
          type: "code",
          consigne: "Compte combien de fois la lettre e apparaît dans la phrase, et affiche ce nombre.",
          depart: py`
            phrase = "le chemin est encore long"
          `,
          attendu: "5",
          exige: [".count("],
          indices: ["La méthode .count(\"e\") compte les e.", "print(phrase.count(\"e\"))"],
          solution: py`
            phrase = "le chemin est encore long"
            print(phrase.count("e"))`
        }
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      id: "indices-texte",
      titre: "Lettre par lettre",
      duree: 7,
      notions: ["[i]", "slice"],
      etapes: [
        {
          texte: "Chaque caractère d'un texte a une **position**, qu'on appelle un **indice**. Attention : on commence à compter à **0**.\n\nOn lit un caractère avec des crochets : `mot[0]`.",
          code: py`
            mot = "Python"
            print(mot[0])
            print(mot[1])`
        },
        {
          texte: "Les indices négatifs partent de la fin : `mot[-1]` est le dernier caractère.",
          code: py`
            mot = "Python"
            print(mot[-1])
            print(mot[-2])`
        },
        {
          texte: "Une **tranche** `mot[début:fin]` découpe un morceau, du début **inclus** jusqu'à la fin **exclue**. Si on omet un côté, on va jusqu'au bord.",
          code: py`
            mot = "Python"
            print(mot[0:3])
            print(mot[2:])
            print(mot[:2])`
        },
        {
          texte: "Vérifie.",
          quiz: {
            question: "Que va afficher ce code ?",
            code: py`
              s = "Bonjour"
              print(s[3])`,
            choix: ["n", "j", "o"],
            bonne: 1,
            explication: "B est en 0, o en 1, n en 2, j en 3.",
            aide: "N'oublie pas : le premier caractère est à l'indice 0."
          }
        }
      ],
      retenir: "`texte[0]` est le premier caractère, `texte[-1]` le dernier, `texte[a:b]` le morceau de a inclus à b exclu.",
      exercices: [
        {
          type: "code",
          consigne: "Affiche la première lettre de prenom, puis sa dernière lettre (deux lignes).",
          depart: py`
            prenom = "Camille"
          `,
          attendu: "C\ne",
          exige: ["prenom["],
          indices: ["La première lettre est à l'indice 0, la dernière à l'indice -1.", "print(prenom[0]) puis print(prenom[-1])"],
          solution: py`
            prenom = "Camille"
            print(prenom[0])
            print(prenom[-1])`
        },
        {
          type: "trous",
          consigne: "Complète pour afficher Lun (les 3 premières lettres).",
          code: py`
            jour = "Lundi"
            print(jour[___:___])`,
          reponses: ["0", "3"],
          attendu: "Lun"
        },
        {
          type: "qcm",
          question: "Que va afficher ce code ?",
          code: py`
              mot = "soleil"
              print(mot[2:5])`,
          choix: ["lei", "olei", "leil"],
          bonne: 0,
          explication: "Indices 2, 3 et 4 (le 5 est exclu) : l, e, i."
        },
        {
          type: "code",
          consigne: "Affiche les initiales de Grace Hopper : la première lettre de prenom collée à la première lettre de nom.",
          depart: py`
            prenom = "Grace"
            nom = "Hopper"
          `,
          attendu: "GH",
          indices: ["prenom[0] donne G, nom[0] donne H.", "print(prenom[0] + nom[0])"],
          solution: py`
            prenom = "Grace"
            nom = "Hopper"
            print(prenom[0] + nom[0])`
        }
      ]
    }
  ],

  defis: [
    {
      id: "d-textes-1", lecon: "textes", genre: "predire", type: "qcm",
      question: "Que va afficher ce code ?",
      code: py`print("3" * 3)`,
      choix: ["9", "333", "Une erreur"],
      bonne: 1,
      explication: "\"3\" est un texte : * le répète trois fois."
    },
    {
      id: "d-textes-2", lecon: "textes", genre: "bug", type: "code",
      consigne: "Corrige le bug : ce code doit afficher Bonjour Sam (avec un espace).",
      depart: py`
        nom = "Sam"
        print("Bonjour" + nom)`,
      attendu: "Bonjour Sam",
      indices: ["+ colle les textes sans ajouter d'espace.", "Mets un espace à la fin de \"Bonjour \"."],
      solution: py`
        nom = "Sam"
        print("Bonjour " + nom)`
    },
    {
      id: "d-fstrings-1", lecon: "fstrings", genre: "predire", type: "qcm",
      question: "Que va afficher ce code ?",
      code: py`
        a = 3
        print(f"{a * 2}{a}")`,
      choix: ["63", "6 3", "a * 2a"],
      bonne: 0,
      explication: "{a * 2} devient 6 et {a} devient 3, collés sans espace : 63."
    },
    {
      id: "d-types-1", lecon: "types", genre: "predire", type: "qcm",
      question: "Que va afficher ce code ?",
      code: py`print(int("7") * 2)`,
      choix: ["77", "14", "Une erreur"],
      bonne: 1,
      explication: "int(\"7\") donne le nombre 7, et 7 × 2 = 14."
    },
    {
      id: "d-types-2", lecon: "types", genre: "bug", type: "code",
      consigne: "Corrige le bug : ce code doit afficher Tu as 12 ans.",
      depart: py`
        age = 12
        print("Tu as " + age + " ans")`,
      attendu: "Tu as 12 ans",
      indices: ["On ne peut pas coller un texte et un nombre avec +.", "Convertis age en texte avec str(age)."],
      solution: py`
        age = 12
        print("Tu as " + str(age) + " ans")`
    },
    {
      id: "d-methodes-1", lecon: "methodes-texte", genre: "predire", type: "qcm",
      question: "Que va afficher ce code ?",
      code: py`print("Mississippi".count("ss"))`,
      choix: ["2", "4", "1"],
      bonne: 0,
      explication: "Le morceau « ss » apparaît deux fois : Mi-ss-i-ss-ippi."
    },
    {
      id: "d-indices-1", lecon: "indices-texte", genre: "predire", type: "qcm",
      question: "Que va afficher ce code ?",
      code: py`
        s = "abcdef"
        print(s[-3:])`,
      choix: ["def", "abc", "cdef"],
      bonne: 0,
      explication: "-3 est le troisième caractère en partant de la fin (d), et on va jusqu'au bout."
    },
    {
      id: "d-indices-2", lecon: "indices-texte", genre: "bug", type: "code",
      consigne: "Corrige le bug : ce code doit afficher la première lettre, P.",
      depart: py`
        mot = "Python"
        print(mot[1])`,
      attendu: "P",
      indices: ["Les indices commencent à 0.", "Remplace 1 par 0."],
      solution: py`
        mot = "Python"
        print(mot[0])`
    },
    {
      id: "d-textes-3",
      lecon: "textes",
      genre: "predire",
      type: "qcm",
      question: "Que va afficher ce code ?",
      code: "print(\"ha\" * 2 + \"!\")",
      choix: ["ha2!", "haha!", "ha ha !"],
      bonne: 1,
      explication: "\"ha\" * 2 répète le texte : \"haha\", puis + colle le point d'exclamation."
    },
    {
      id: "d-fstrings-2",
      lecon: "fstrings",
      genre: "bug",
      type: "code",
      consigne: "Corrige le bug : ce code doit afficher Lina a 14 ans.",
      depart: "nom = \"Lina\"\nage = 14\nprint(\"{nom} a {age} ans\")",
      attendu: "Lina a 14 ans",
      indices: ["Les accolades ne sont remplacées que dans une f-string.", "Ajoute un f juste avant les guillemets."],
      solution: "nom = \"Lina\"\nage = 14\nprint(f\"{nom} a {age} ans\")"
    },
    {
      id: "d-fstrings-3",
      lecon: "fstrings",
      genre: "predire",
      type: "qcm",
      question: "Que va afficher ce code ?",
      code: "prix = 4\nprint(f\"Total : {prix * 3} €\")",
      choix: ["Total : {prix * 3} €", "Total : 12 €", "Total : 4 * 3 €"],
      bonne: 1,
      explication: "Dans une f-string, ce qui est entre accolades est calculé : 4 × 3 = 12."
    },
    {
      id: "d-types-3",
      lecon: "types",
      genre: "predire",
      type: "qcm",
      question: "Que va afficher ce code ?",
      code: "print(float(\"2\") * 3)",
      choix: ["6", "6.0", "222"],
      bonne: 1,
      explication: "float(\"2\") donne le nombre décimal 2.0, et 2.0 × 3 = 6.0."
    },
    {
      id: "d-methodes-2",
      lecon: "methodes-texte",
      genre: "bug",
      type: "code",
      consigne: "Corrige le bug : ce code doit afficher BONJOUR en majuscules.",
      depart: "mot = \"bonjour\"\nprint(mot.upper)",
      attendu: "BONJOUR",
      indices: ["Une méthode s'appelle avec des parenthèses, même vides.", "Écris mot.upper()."],
      solution: "mot = \"bonjour\"\nprint(mot.upper())"
    },
    {
      id: "d-methodes-3",
      lecon: "methodes-texte",
      genre: "predire",
      type: "qcm",
      question: "Que va afficher ce code ?",
      code: "print(\"le chat\".replace(\"chat\", \"chien\"))",
      choix: ["le chat", "le chien", "chien"],
      bonne: 1,
      explication: "replace remplace le premier texte par le second : « chat » devient « chien »."
    },
    {
      id: "d-indices-3",
      lecon: "indices-texte",
      genre: "predire",
      type: "qcm",
      question: "Que va afficher ce code ?",
      code: "mot = \"bonjour\"\nprint(mot[1:4])",
      choix: ["onj", "bonj", "onjo"],
      bonne: 0,
      explication: "On prend les indices 1, 2 et 3 (le 4 est exclu) : o, n, j."
    }
  ]
});
