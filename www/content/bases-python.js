/*
  Tuply : contenu du parcours « Bases de Python »

  Hiérarchie : parcours → modules → leçons → exercices.
  Pour ajouter une leçon, copie un bloc { id: ..., titre: ... } et modifie-le.
  Chaque leçon doit avoir un « id » unique : il sert à retenir la progression.
  Ne change pas l'id d'une leçon déjà publiée, sinon la progression des élèves sur cette leçon est perdue.

  Le code Python s'écrit entre py` et ` : on peut l'indenter librement dans ce fichier,
  le décalage commun est retiré automatiquement.

  Une leçon :
    id          identifiant unique, sans espace (ex. "boucles-for")
    titre       titre affiché
    duree       durée estimée en minutes
    explication texte court (une ou deux phrases)
    exemple     code Python montré et exécuté pour afficher le « Résultat »
    retenir     phrase « À retenir » (facultatif)
    exercices   liste d'exercices (voir ci-dessous)

  Un exercice de code (type: "code") :
    consigne    ce que l'élève doit faire
    depart      code déjà écrit dans l'éditeur (facultatif)
    attendu     texte exact que le programme doit afficher (facultatif)
    tests       code Python lancé après celui de l'élève, avec des assert (facultatif)
    exige       mots qui doivent apparaître dans le code, ex. ["for"] (facultatif)
    interdit    mots qui ne doivent pas apparaître, ex. ["max("] (facultatif)
    indices     deux indices, du plus vague au plus précis
    solution    une solution correcte, montrée en dernier recours

  Un QCM (type: "qcm") :
    question    la question (un bout de code peut aller dans « code »)
    choix       liste des réponses possibles
    bonne       numéro de la bonne réponse, en comptant à partir de 0
    explication affichée après la bonne réponse
*/

/* Retire le décalage commun d'un bloc de code (les \n et \t restent tels quels pour Python). */
function py(parts, ...vals) {
  const s = String.raw(parts, ...vals).replace(/^\n/, "").replace(/\s+$/, "");
  const marges = s.split("\n").filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length);
  const m = marges.length ? Math.min(...marges) : 0;
  return s.split("\n").map((l) => l.slice(m)).join("\n");
}

window.TUPLY_PARCOURS = {
  titre: "Bases de Python",
  modules: [
    /* ------------------------------------------------------------------ */
    {
      titre: "Premiers pas",
      sujet: "print, calculs, variables, textes, types",
      lecons: [
        {
          id: "print",
          titre: "Dire bonjour",
          duree: 5,
          explication: "La fonction print affiche un texte à l'écran. Le texte s'écrit entre guillemets.",
          exemple: py`
            print("Salut !")
            print("Je m'appelle Tuply")`,
          retenir: "chaque print affiche une nouvelle ligne.",
          exercices: [
            {
              type: "code",
              consigne: "Affiche exactement : Bonjour Tuply",
              depart: "# Écris ton code ici\n",
              attendu: "Bonjour Tuply",
              indices: [
                "Utilise la fonction print.",
                "Le texte va entre guillemets, à l'intérieur des parenthèses : print(\"...\")"
              ],
              solution: py`print("Bonjour Tuply")`
            },
            {
              type: "code",
              consigne: "Affiche deux lignes : J'apprends Python, puis C'est parti !",
              attendu: "J'apprends Python\nC'est parti !",
              indices: [
                "Il faut deux print, un par ligne.",
                "Le texte contient une apostrophe : entoure-le de guillemets doubles, comme print(\"J'apprends Python\")."
              ],
              solution: py`
                print("J'apprends Python")
                print("C'est parti !")`
            },
            {
              type: "qcm",
              question: "Que va afficher ce code ?",
              code: py`print("2 + 3")`,
              choix: ["5", "2 + 3", "Une erreur"],
              bonne: 1,
              explication: "Entre guillemets, c'est un texte : Python l'affiche tel quel, sans calculer."
            }
          ]
        },
        {
          id: "calculs",
          titre: "Calculer avec Python",
          duree: 6,
          explication: "Python est une calculatrice : + et - pour additionner et soustraire, * pour multiplier, / pour diviser. // donne la division entière, % le reste, et ** la puissance.",
          exemple: py`
            print(7 + 3)
            print(7 / 2)
            print(7 // 2)
            print(7 % 2)
            print(2 ** 3)`,
          retenir: "sans guillemets, Python calcule. Avec des guillemets, il affiche le texte.",
          exercices: [
            {
              type: "code",
              consigne: "Affiche le résultat de 12 multiplié par 4.",
              attendu: "48",
              exige: ["*"],
              indices: [
                "La multiplication s'écrit avec une étoile : *",
                "Écris print(12 * 4), sans guillemets."
              ],
              solution: py`print(12 * 4)`
            },
            {
              type: "qcm",
              question: "Que va afficher ce code ?",
              code: py`print(10 / 4)`,
              choix: ["2", "2.5", "2,5"],
              bonne: 1,
              explication: "/ fait une vraie division. Python écrit la virgule avec un point : 2.5"
            },
            {
              type: "code",
              consigne: "Combien de semaines complètes y a-t-il dans 30 jours ? Affiche-le avec la division entière.",
              attendu: "4",
              exige: ["//"],
              indices: [
                "Une semaine dure 7 jours. La division entière s'écrit //",
                "Écris print(30 // 7)."
              ],
              solution: py`print(30 // 7)`
            }
          ]
        },
        {
          id: "variables",
          titre: "Les variables",
          duree: 6,
          explication: "Une variable est une étiquette collée sur une valeur. On la crée avec le signe =.",
          exemple: py`
            age = 12
            print(age + 1)`,
          retenir: "le nom de la variable est à gauche du =, la valeur à droite.",
          exercices: [
            {
              type: "code",
              consigne: "Crée une variable nombre égale à 4, puis affiche nombre * 3.",
              depart: "nombre = \n",
              attendu: "12",
              tests: py`assert nombre == 4, "La variable nombre doit valoir 4."`,
              indices: [
                "Écris 4 après le signe = pour donner sa valeur à la variable.",
                "Sur la ligne suivante, affiche le calcul avec print(nombre * 3)."
              ],
              solution: py`
                nombre = 4
                print(nombre * 3)`
            },
            {
              type: "qcm",
              question: "Que vaut x à la fin ?",
              code: py`
                x = 5
                x = x + 2`,
              choix: ["5", "7", "x + 2"],
              bonne: 1,
              explication: "Python calcule d'abord x + 2 (5 + 2), puis range le résultat 7 dans x."
            },
            {
              type: "code",
              consigne: "Un cahier coûte 3 euros et tu en achètes 5. Crée une variable total qui contient le prix total, puis affiche-la.",
              depart: py`
                prix = 3
                quantite = 5
              ` + "\n",
              attendu: "15",
              tests: py`assert total == 15, "La variable total doit valoir 15."`,
              indices: [
                "Le total, c'est le prix multiplié par la quantité.",
                "Écris total = prix * quantite, puis print(total)."
              ],
              solution: py`
                prix = 3
                quantite = 5
                total = prix * quantite
                print(total)`
            }
          ]
        },
        {
          id: "textes",
          titre: "Les textes",
          duree: 7,
          explication: "On colle deux textes avec +. Une f-string (un texte précédé de f) insère la valeur d'une variable entre accolades. len donne le nombre de caractères.",
          exemple: py`
            prenom = "Lina"
            print("Salut " + prenom)
            print(f"{prenom} a {len(prenom)} lettres")`,
          retenir: "dans une f-string, ce qui est entre { } est remplacé par sa valeur.",
          exercices: [
            {
              type: "code",
              consigne: "La variable prenom vaut \"Sami\". Affiche Bonjour Sami ! en utilisant la variable.",
              depart: py`prenom = "Sami"` + "\n",
              attendu: "Bonjour Sami !",
              exige: ["prenom"],
              tests: py`assert prenom == "Sami", "Ne change pas la valeur de prenom."`,
              indices: [
                "Tu peux écrire une f-string : f\"Bonjour {prenom} !\"",
                "Écris print(f\"Bonjour {prenom} !\")."
              ],
              solution: py`
                prenom = "Sami"
                print(f"Bonjour {prenom} !")`
            },
            {
              type: "code",
              consigne: "Affiche le nombre de lettres du mot \"anticonstitutionnellement\".",
              attendu: "25",
              exige: ["len"],
              indices: [
                "La fonction len compte les caractères d'un texte.",
                "Écris print(len(\"anticonstitutionnellement\"))."
              ],
              solution: py`print(len("anticonstitutionnellement"))`
            },
            {
              type: "qcm",
              question: "Que va afficher ce code ?",
              code: py`print("ha" * 3)`,
              choix: ["ha3", "hahaha", "Une erreur"],
              bonne: 1,
              explication: "Multiplier un texte par un nombre le répète : \"ha\" * 3 donne hahaha."
            }
          ]
        },
        {
          id: "types",
          titre: "Les types",
          duree: 6,
          explication: "Chaque valeur a un type : int pour les nombres entiers, float pour les nombres à virgule, str pour les textes.",
          exemple: py`
            print(type(7))
            print(type(2.5))
            print(type("chat"))`,
          retenir: "en Python, la virgule des nombres s'écrit avec un point : 2.5",
          exercices: [
            {
              type: "code",
              consigne: "La variable texte contient \"8\". Transforme-la en nombre avec int(), puis affiche ce nombre plus 2.",
              depart: py`texte = "8"` + "\n",
              attendu: "10",
              exige: ["int("],
              indices: [
                "int(texte) donne le nombre 8 à partir du texte \"8\".",
                "Tu peux écrire directement print(int(texte) + 2)."
              ],
              solution: py`
                texte = "8"
                print(int(texte) + 2)`
            },
            {
              type: "qcm",
              question: "Que va afficher ce code ?",
              code: py`print("5" + "5")`,
              choix: ["10", "55", "Une erreur"],
              bonne: 1,
              explication: "\"5\" est un texte : + colle les deux textes au lieu de les additionner."
            },
            {
              type: "code",
              consigne: "Affiche Score : 42 en collant le texte \"Score : \" et la variable score avec +.",
              depart: py`score = 42` + "\n",
              attendu: "Score : 42",
              exige: ["str(", "+"],
              indices: [
                "On ne peut pas coller un texte et un nombre avec +. Il faut d'abord transformer le nombre en texte avec str().",
                "Écris print(\"Score : \" + str(score))."
              ],
              solution: py`
                score = 42
                print("Score : " + str(score))`
            }
          ]
        }
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      titre: "Décisions",
      sujet: "if, else, elif, comparaisons",
      lecons: [
        {
          id: "comparaisons",
          titre: "Comparer des valeurs",
          duree: 5,
          explication: "Une comparaison répond True (vrai) ou False (faux). On compare avec ==, !=, <, >, <= et >=.",
          exemple: py`
            print(3 > 2)
            print(5 == 4)`,
          retenir: "= range une valeur, == compare deux valeurs.",
          exercices: [
            {
              type: "qcm",
              question: "Que va afficher ce code ?",
              code: py`print(10 >= 10)`,
              choix: ["True", "False", "Une erreur"],
              bonne: 0,
              explication: ">= veut dire « plus grand ou égal ». 10 est égal à 10, donc c'est vrai."
            },
            {
              type: "code",
              consigne: "Affiche le résultat de la comparaison : 7 est-il différent de 3 ?",
              attendu: "True",
              exige: ["!="],
              indices: [
                "« Différent de » s'écrit != en Python.",
                "Écris print(7 != 3)."
              ],
              solution: py`print(7 != 3)`
            },
            {
              type: "qcm",
              question: "Que va afficher ce code ?",
              code: py`print("chat" == "Chat")`,
              choix: ["True", "False"],
              bonne: 1,
              explication: "Python fait la différence entre majuscules et minuscules : les deux textes ne sont pas égaux."
            }
          ]
        },
        {
          id: "if-else",
          titre: "Les conditions",
          duree: 7,
          explication: "if teste une condition. Le code décalé en dessous ne s'exécute que si elle est vraie. else gère le cas contraire.",
          exemple: py`
            age = 15
            if age >= 18:
                print("Majeur")
            else:
                print("Mineur")`,
          retenir: "if et else se terminent par deux-points, et le code en dessous est décalé de 4 espaces.",
          exercices: [
            {
              type: "code",
              consigne: "Ici, age vaut 20. Affiche Majeur si age vaut 18 ou plus.",
              depart: "age = 20\n",
              attendu: "Majeur",
              exige: ["if"],
              indices: [
                "Commence une ligne par if age >= 18: (n'oublie pas les deux-points).",
                "Sur la ligne suivante, décale de 4 espaces (touche Tab) et écris print(\"Majeur\")."
              ],
              solution: py`
                age = 20
                if age >= 18:
                    print("Majeur")`
            },
            {
              type: "code",
              consigne: "Ici, note vaut 8. Affiche Réussi si note vaut 10 ou plus, sinon affiche Raté.",
              depart: "note = 8\n",
              attendu: "Raté",
              exige: ["if", "else"],
              indices: [
                "Tu as besoin d'un if avec la condition note >= 10, puis d'un else.",
                "else: s'écrit au même niveau que if, et son print est décalé de 4 espaces."
              ],
              solution: py`
                note = 8
                if note >= 10:
                    print("Réussi")
                else:
                    print("Raté")`
            },
            {
              type: "qcm",
              question: "Que va afficher ce code ?",
              code: py`
                x = 3
                if x > 5:
                    print("Grand")
                print("Fini")`,
              choix: ["Grand puis Fini", "Fini", "Rien du tout"],
              bonne: 1,
              explication: "La condition est fausse, donc print(\"Grand\") est sauté. print(\"Fini\") n'est pas décalé : il s'exécute toujours."
            }
          ]
        },
        {
          id: "elif",
          titre: "Plusieurs cas avec elif",
          duree: 7,
          explication: "elif (contraction de « else if ») ajoute un autre cas. Python teste les conditions dans l'ordre et s'arrête à la première qui est vraie.",
          exemple: py`
            temperature = 18
            if temperature >= 25:
                print("Il fait chaud")
            elif temperature >= 15:
                print("Il fait doux")
            else:
                print("Il fait froid")`,
          retenir: "seul le premier cas vrai est exécuté.",
          exercices: [
            {
              type: "code",
              consigne: "Ici, note vaut 14. Affiche Très bien si note vaut 16 ou plus, Bien si elle vaut 12 ou plus, sinon Continue tes efforts.",
              depart: "note = 14\n",
              attendu: "Bien",
              exige: ["if", "elif", "else"],
              indices: [
                "Commence par le cas le plus haut : if note >= 16:",
                "Puis elif note >= 12: et enfin else:, chacun suivi de son print décalé."
              ],
              solution: py`
                note = 14
                if note >= 16:
                    print("Très bien")
                elif note >= 12:
                    print("Bien")
                else:
                    print("Continue tes efforts")`
            },
            {
              type: "qcm",
              question: "Que va afficher ce code ?",
              code: py`
                n = 50
                if n > 10:
                    print("A")
                elif n > 40:
                    print("B")
                else:
                    print("C")`,
              choix: ["A", "B", "A puis B"],
              bonne: 0,
              explication: "n > 10 est déjà vrai : Python affiche A et ne regarde pas les cas suivants. L'ordre des conditions compte."
            }
          ]
        },
        {
          id: "logique",
          titre: "Combiner avec and, or, not",
          duree: 7,
          explication: "and est vrai si les deux conditions sont vraies. or est vrai si au moins une est vraie. not inverse une condition.",
          exemple: py`
            age = 16
            billet = True
            print(age >= 12 and billet)
            print(age < 12 or age > 65)
            print(not billet)`,
          retenir: "and : les deux. or : au moins une. not : le contraire.",
          exercices: [
            {
              type: "code",
              consigne: "Ici, n vaut 7. Affiche True si n est entre 1 et 10 (inclus), en utilisant and.",
              depart: "n = 7\n",
              attendu: "True",
              exige: ["and"],
              indices: [
                "Il faut deux conditions : n >= 1 et n <= 10.",
                "Écris print(n >= 1 and n <= 10)."
              ],
              solution: py`
                n = 7
                print(n >= 1 and n <= 10)`
            },
            {
              type: "code",
              consigne: "Ici, age vaut 15 et avec_parent vaut True. Affiche Entrée autorisée si la personne a 18 ans ou plus, ou si elle est avec un parent.",
              depart: py`
                age = 15
                avec_parent = True
              ` + "\n",
              attendu: "Entrée autorisée",
              exige: ["if", "or"],
              indices: [
                "La condition est : age >= 18 or avec_parent",
                "Écris if age >= 18 or avec_parent: puis, décalé, print(\"Entrée autorisée\")."
              ],
              solution: py`
                age = 15
                avec_parent = True
                if age >= 18 or avec_parent:
                    print("Entrée autorisée")`
            },
            {
              type: "qcm",
              question: "Que va afficher ce code ?",
              code: py`print(True and False)`,
              choix: ["True", "False"],
              bonne: 1,
              explication: "Avec and, il faut que les deux soient vrais. Ici, l'un est faux, donc le résultat est False."
            }
          ]
        }
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      titre: "Boucles",
      sujet: "for, while, range, break",
      lecons: [
        {
          id: "range",
          titre: "Compter avec range",
          duree: 6,
          explication: "Une boucle for répète une action. range(3) donne les nombres 0, 1 et 2. range(1, 4) commence à 1 et s'arrête avant 4.",
          exemple: py`
            for i in range(3):
                print("Tour", i)`,
          retenir: "range s'arrête juste avant le dernier nombre indiqué.",
          exercices: [
            {
              type: "qcm",
              question: "Combien de lignes affiche ce code ?",
              code: py`
                for i in range(4):
                    print("Coucou")`,
              choix: ["3", "4", "5"],
              bonne: 1,
              explication: "range(4) donne 0, 1, 2 et 3 : la boucle fait 4 tours."
            },
            {
              type: "code",
              consigne: "Avec une boucle for, affiche les nombres de 0 à 4, un par ligne.",
              attendu: "0\n1\n2\n3\n4",
              exige: ["for", "range"],
              indices: [
                "range(5) donne 0, 1, 2, 3 et 4.",
                "Écris for i in range(5): puis, décalé, print(i)."
              ],
              solution: py`
                for i in range(5):
                    print(i)`
            },
            {
              type: "code",
              consigne: "Affiche 10, 20 et 30, un par ligne, avec range et un pas de 10.",
              attendu: "10\n20\n30",
              exige: ["for", "range"],
              indices: [
                "range accepte un troisième nombre, le pas : range(début, fin, pas).",
                "range(10, 31, 10) donne 10, 20 et 30."
              ],
              solution: py`
                for n in range(10, 31, 10):
                    print(n)`
            }
          ]
        },
        {
          id: "boucles-for",
          titre: "Répéter avec for",
          duree: 6,
          explication: "Une boucle for répète une action pour chaque élément d'une liste. Fini le copier-coller !",
          exemple: py`
            fruits = ["pomme", "kiwi", "mangue"]

            for fruit in fruits:
                print("Miam :", fruit)`,
          retenir: "les 4 espaces devant print indiquent ce qui est répété.",
          exercices: [
            {
              type: "code",
              consigne: "Affiche les nombres de 1 à 3, un par ligne, avec une boucle for.",
              attendu: "1\n2\n3",
              exige: ["for"],
              indices: [
                "range(1, 4) donne les nombres 1, 2 et 3.",
                "Écris for i in range(1, 4): puis, décalé de 4 espaces, print(i)."
              ],
              solution: py`
                for i in range(1, 4):
                    print(i)`
            },
            {
              type: "code",
              consigne: "Pour chaque prénom de la liste, affiche Salut suivi du prénom.",
              depart: py`prenoms = ["Lina", "Tom", "Sami"]` + "\n",
              attendu: "Salut Lina\nSalut Tom\nSalut Sami",
              exige: ["for"],
              indices: [
                "Écris for prenom in prenoms: pour parcourir la liste.",
                "Dans la boucle : print(\"Salut\", prenom). La virgule ajoute un espace."
              ],
              solution: py`
                prenoms = ["Lina", "Tom", "Sami"]
                for prenom in prenoms:
                    print("Salut", prenom)`
            },
            {
              type: "qcm",
              question: "Que se passe-t-il si on oublie les 4 espaces devant print ?",
              code: py`
                for i in range(3):
                print(i)`,
              choix: ["Ça affiche 0, 1 et 2", "Ça n'affiche que 0", "Python signale une erreur"],
              bonne: 2,
              explication: "Après les deux-points, Python attend un bloc décalé. Sans décalage, il signale une IndentationError."
            }
          ]
        },
        {
          id: "accumuler",
          titre: "Additionner dans une boucle",
          duree: 7,
          explication: "Pour faire un total, on part d'une variable à 0 et on lui ajoute une valeur à chaque tour. total += n veut dire total = total + n.",
          exemple: py`
            total = 0
            for n in [5, 10, 20]:
                total += n
            print(total)`,
          retenir: "on crée la variable avant la boucle, et on affiche le résultat après.",
          exercices: [
            {
              type: "code",
              consigne: "Calcule la somme des nombres de 1 à 100 avec une boucle for, puis affiche-la.",
              depart: "total = 0\n",
              attendu: "5050",
              exige: ["for"],
              indices: [
                "range(1, 101) donne les nombres de 1 à 100.",
                "Dans la boucle, ajoute chaque nombre : total += i. Puis, après la boucle (sans décalage), print(total)."
              ],
              solution: py`
                total = 0
                for i in range(1, 101):
                    total += i
                print(total)`
            },
            {
              type: "code",
              consigne: "Compte combien de nombres pairs il y a dans la liste, puis affiche ce nombre.",
              depart: py`
                nombres = [3, 8, 12, 5, 6]
                pairs = 0
              ` + "\n",
              attendu: "3",
              exige: ["for", "if"],
              indices: [
                "Un nombre est pair si le reste de sa division par 2 vaut 0 : n % 2 == 0",
                "Dans la boucle : if n % 2 == 0: puis, encore décalé, pairs += 1. Affiche pairs après la boucle."
              ],
              solution: py`
                nombres = [3, 8, 12, 5, 6]
                pairs = 0
                for n in nombres:
                    if n % 2 == 0:
                        pairs += 1
                print(pairs)`
            },
            {
              type: "qcm",
              question: "Combien de fois ce code affiche-t-il quelque chose ?",
              code: py`
                total = 0
                for n in range(3):
                    total += n
                    print(total)`,
              choix: ["1 fois", "3 fois", "Jamais"],
              bonne: 1,
              explication: "print est décalé : il fait partie de la boucle, donc il s'exécute à chaque tour."
            }
          ]
        },
        {
          id: "while",
          titre: "Répéter avec while",
          duree: 7,
          explication: "while répète tant qu'une condition est vraie. Attention : il faut que la condition finisse par devenir fausse.",
          exemple: py`
            n = 3
            while n > 0:
                print(n)
                n = n - 1
            print("Décollage !")`,
          retenir: "si la condition reste toujours vraie, la boucle ne s'arrête jamais.",
          exercices: [
            {
              type: "code",
              consigne: "Avec une boucle while, affiche 2, 4, 6 et 8, un par ligne.",
              depart: "n = 2\n",
              attendu: "2\n4\n6\n8",
              exige: ["while"],
              indices: [
                "La condition peut être while n <= 8:",
                "Dans la boucle, affiche n puis ajoute 2 : n = n + 2"
              ],
              solution: py`
                n = 2
                while n <= 8:
                    print(n)
                    n = n + 2`
            },
            {
              type: "code",
              consigne: "Une plante mesure 5 cm et double chaque semaine. Avec while, compte combien de semaines il faut pour qu'elle dépasse 100 cm, puis affiche ce nombre.",
              depart: py`
                taille = 5
                semaines = 0
              ` + "\n",
              attendu: "5",
              exige: ["while"],
              indices: [
                "Tant que taille <= 100, on double la taille et on ajoute 1 aux semaines.",
                "while taille <= 100: puis, décalé, taille = taille * 2 et semaines += 1. Affiche semaines après la boucle."
              ],
              solution: py`
                taille = 5
                semaines = 0
                while taille <= 100:
                    taille = taille * 2
                    semaines += 1
                print(semaines)`
            },
            {
              type: "qcm",
              question: "Que fait ce code ?",
              code: py`
                n = 1
                while n > 0:
                    print(n)
                    n = n + 1`,
              choix: ["Il affiche 1 puis s'arrête", "Il ne s'arrête jamais", "Il affiche une erreur"],
              bonne: 1,
              explication: "n augmente à chaque tour, donc n > 0 reste toujours vrai : c'est une boucle infinie."
            }
          ]
        },
        {
          id: "break",
          titre: "Sortir d'une boucle",
          duree: 6,
          explication: "break arrête la boucle tout de suite. continue passe directement au tour suivant.",
          exemple: py`
            for n in [1, 2, 3, 4, 5]:
                if n == 4:
                    break
                print(n)`,
          retenir: "break sort de la boucle, continue saute seulement le tour en cours.",
          exercices: [
            {
              type: "code",
              consigne: "Affiche les nombres de la liste un par un, mais arrête-toi dès que tu tombes sur un nombre négatif (sans l'afficher).",
              depart: py`nombres = [4, 7, -1, 9]` + "\n",
              attendu: "4\n7",
              exige: ["for", "break"],
              indices: [
                "Dans la boucle, teste d'abord if n < 0: et utilise break.",
                "Le print(n) vient après le if, au même niveau de décalage que le if."
              ],
              solution: py`
                nombres = [4, 7, -1, 9]
                for n in nombres:
                    if n < 0:
                        break
                    print(n)`
            },
            {
              type: "qcm",
              question: "Que va afficher ce code ?",
              code: py`
                for n in range(5):
                    if n == 2:
                        continue
                    print(n)`,
              choix: ["0 et 1", "0, 1, 3 et 4", "0, 1, 2, 3 et 4"],
              bonne: 1,
              explication: "continue saute seulement le tour où n vaut 2. La boucle reprend ensuite normalement."
            }
          ]
        }
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      titre: "Listes et dictionnaires",
      sujet: "ranger plusieurs valeurs",
      lecons: [
        {
          id: "listes",
          titre: "Les listes",
          duree: 6,
          explication: "Une liste range plusieurs valeurs dans l'ordre, entre crochets. On compte les positions à partir de 0.",
          exemple: py`
            couleurs = ["rouge", "vert", "bleu"]
            print(couleurs[0])
            print(len(couleurs))`,
          retenir: "le premier élément est à la position 0.",
          exercices: [
            {
              type: "code",
              consigne: "Affiche le deuxième élément de la liste.",
              depart: py`animaux = ["chat", "chien", "lapin"]` + "\n",
              attendu: "chien",
              exige: ["animaux["],
              indices: [
                "Les positions commencent à 0 : le deuxième élément est à la position 1.",
                "Écris print(animaux[1])."
              ],
              solution: py`
                animaux = ["chat", "chien", "lapin"]
                print(animaux[1])`
            },
            {
              type: "code",
              consigne: "Ajoute \"kiwi\" à la liste avec append, puis affiche la liste.",
              depart: py`fruits = ["pomme", "poire"]` + "\n",
              attendu: "['pomme', 'poire', 'kiwi']",
              exige: ["append"],
              indices: [
                "On ajoute un élément à la fin avec liste.append(valeur).",
                "Écris fruits.append(\"kiwi\") puis print(fruits)."
              ],
              solution: py`
                fruits = ["pomme", "poire"]
                fruits.append("kiwi")
                print(fruits)`
            },
            {
              type: "qcm",
              question: "Que va afficher ce code ?",
              code: py`
                couleurs = ["rouge", "vert", "bleu"]
                print(couleurs[-1])`,
              choix: ["rouge", "bleu", "Une erreur"],
              bonne: 1,
              explication: "Une position négative compte depuis la fin : -1 est le dernier élément."
            }
          ]
        },
        {
          id: "listes-outils",
          titre: "Travailler avec les listes",
          duree: 7,
          explication: "Python a des outils tout prêts : sum fait la somme, max et min trouvent le plus grand et le plus petit, sorted trie, et in vérifie si un élément est présent.",
          exemple: py`
            notes = [12, 15, 9, 18]
            print(sum(notes))
            print(max(notes), min(notes))
            print(sorted(notes))
            print(15 in notes)`,
          retenir: "len(liste) donne le nombre d'éléments, sum(liste) leur total.",
          exercices: [
            {
              type: "code",
              consigne: "Affiche la moyenne des notes : leur somme divisée par leur nombre.",
              depart: py`notes = [12, 15, 9, 18]` + "\n",
              attendu: "13.5",
              exige: ["sum", "len"],
              indices: [
                "sum(notes) donne le total, len(notes) le nombre de notes.",
                "Écris print(sum(notes) / len(notes))."
              ],
              solution: py`
                notes = [12, 15, 9, 18]
                print(sum(notes) / len(notes))`
            },
            {
              type: "code",
              consigne: "Affiche Trouvé si \"kiwi\" est dans la liste, sinon Absent.",
              depart: py`fruits = ["pomme", "kiwi", "mangue"]` + "\n",
              attendu: "Trouvé",
              exige: ["if", "in"],
              indices: [
                "La condition \"kiwi\" in fruits vaut True si kiwi est dans la liste.",
                "if \"kiwi\" in fruits: puis print(\"Trouvé\"), et else: avec print(\"Absent\")."
              ],
              solution: py`
                fruits = ["pomme", "kiwi", "mangue"]
                if "kiwi" in fruits:
                    print("Trouvé")
                else:
                    print("Absent")`
            },
            {
              type: "qcm",
              question: "Que va afficher ce code ?",
              code: py`print(sorted([3, 1, 2]))`,
              choix: ["[1, 2, 3]", "[3, 2, 1]", "6"],
              bonne: 0,
              explication: "sorted renvoie une nouvelle liste rangée du plus petit au plus grand."
            }
          ]
        },
        {
          id: "dictionnaires",
          titre: "Les dictionnaires",
          duree: 7,
          explication: "Un dictionnaire associe des clés à des valeurs, comme un répertoire : on cherche une valeur grâce à sa clé.",
          exemple: py`
            ages = {"Lina": 14, "Tom": 12}
            print(ages["Lina"])
            ages["Sami"] = 13
            print(ages)`,
          retenir: "on lit une valeur avec dico[cle], et on en ajoute une avec dico[cle] = valeur.",
          exercices: [
            {
              type: "code",
              consigne: "Affiche le prix de la \"pizza\" grâce au dictionnaire.",
              depart: py`prix = {"pizza": 9, "salade": 7}` + "\n",
              attendu: "9",
              exige: ["prix["],
              indices: [
                "La clé est le texte \"pizza\".",
                "Écris print(prix[\"pizza\"])."
              ],
              solution: py`
                prix = {"pizza": 9, "salade": 7}
                print(prix["pizza"])`
            },
            {
              type: "code",
              consigne: "Ajoute les \"frites\" à 4 euros dans le dictionnaire, puis affiche le dictionnaire.",
              depart: py`prix = {"pizza": 9, "salade": 7}` + "\n",
              attendu: "{'pizza': 9, 'salade': 7, 'frites': 4}",
              tests: py`assert prix.get("frites") == 4, "Le dictionnaire doit contenir les frites à 4."`,
              indices: [
                "On ajoute une clé avec dico[cle] = valeur.",
                "Écris prix[\"frites\"] = 4 puis print(prix)."
              ],
              solution: py`
                prix = {"pizza": 9, "salade": 7}
                prix["frites"] = 4
                print(prix)`
            },
            {
              type: "qcm",
              question: "Que se passe-t-il ici ?",
              code: py`
                prix = {"pizza": 9}
                print(prix["burger"])`,
              choix: ["Ça affiche 0", "Ça affiche None", "Python signale une KeyError"],
              bonne: 2,
              explication: "La clé burger n'existe pas : Python signale une KeyError."
            }
          ]
        },
        {
          id: "dico-boucle",
          titre: "Parcourir un dictionnaire",
          duree: 7,
          explication: "Avec for et .items(), on parcourt chaque couple clé et valeur d'un dictionnaire.",
          exemple: py`
            ages = {"Lina": 14, "Tom": 12}
            for nom, age in ages.items():
                print(nom, "a", age, "ans")`,
          retenir: "for cle, valeur in dico.items(): donne les deux à chaque tour.",
          exercices: [
            {
              type: "code",
              consigne: "Pour chaque fruit du stock, affiche une ligne comme pommes : 5",
              depart: py`stock = {"pommes": 5, "poires": 0, "kiwis": 3}` + "\n",
              attendu: "pommes : 5\npoires : 0\nkiwis : 3",
              exige: ["for", "items"],
              indices: [
                "Écris for fruit, n in stock.items():",
                "Dans la boucle : print(fruit, \":\", n), ou une f-string f\"{fruit} : {n}\"."
              ],
              solution: py`
                stock = {"pommes": 5, "poires": 0, "kiwis": 3}
                for fruit, n in stock.items():
                    print(fruit, ":", n)`
            },
            {
              type: "code",
              consigne: "Affiche seulement le nom des fruits en rupture de stock (quantité 0).",
              depart: py`stock = {"pommes": 5, "poires": 0, "kiwis": 3, "figues": 0}` + "\n",
              attendu: "poires\nfigues",
              exige: ["for", "if"],
              indices: [
                "Parcours stock.items() et teste si la quantité vaut 0.",
                "for fruit, n in stock.items(): puis if n == 0: et print(fruit)."
              ],
              solution: py`
                stock = {"pommes": 5, "poires": 0, "kiwis": 3, "figues": 0}
                for fruit, n in stock.items():
                    if n == 0:
                        print(fruit)`
            }
          ]
        },
        {
          id: "comprehensions",
          titre: "Compréhensions de liste",
          duree: 8,
          explication: "Une compréhension construit une liste en une ligne, à la place d'une boucle. On peut ajouter un if à la fin pour filtrer.",
          exemple: py`
            carres = [n * n for n in range(1, 5)]
            print(carres)
            grands = [n for n in carres if n > 5]
            print(grands)`,
          retenir: "[calcul for variable in séquence if condition] crée une nouvelle liste.",
          exercices: [
            {
              type: "code",
              consigne: "Affiche la liste des cubes de 1 à 4, avec une compréhension.",
              attendu: "[1, 8, 27, 64]",
              exige: ["for"],
              indices: [
                "Le cube de n s'écrit n ** 3 (ou n * n * n).",
                "Écris print([n ** 3 for n in range(1, 5)])."
              ],
              solution: py`print([n ** 3 for n in range(1, 5)])`
            },
            {
              type: "code",
              consigne: "Avec une compréhension, affiche la liste des nombres pairs de 1 à 10.",
              attendu: "[2, 4, 6, 8, 10]",
              exige: ["for", "if"],
              indices: [
                "Pars de range(1, 11) et garde seulement les n où n % 2 == 0.",
                "Écris print([n for n in range(1, 11) if n % 2 == 0])."
              ],
              solution: py`print([n for n in range(1, 11) if n % 2 == 0])`
            }
          ]
        }
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      titre: "Fonctions",
      sujet: "def, paramètres, return",
      lecons: [
        {
          id: "def",
          titre: "Créer une fonction",
          duree: 6,
          explication: "Une fonction est un bloc de code qui porte un nom. On la crée avec def, puis on l'appelle autant de fois qu'on veut en écrivant son nom suivi de parenthèses.",
          exemple: py`
            def saluer():
                print("Bonjour !")
                print("Bienvenue sur Tuply")

            saluer()
            saluer()`,
          retenir: "créer une fonction ne l'exécute pas : il faut l'appeler.",
          exercices: [
            {
              type: "code",
              consigne: "Crée une fonction encourager qui affiche Tu vas y arriver ! puis appelle-la deux fois.",
              attendu: "Tu vas y arriver !\nTu vas y arriver !",
              exige: ["def"],
              tests: py`assert callable(encourager), "Il faut une fonction nommée encourager."`,
              indices: [
                "Commence par def encourager(): puis, décalé, le print.",
                "Après la fonction, sans décalage, écris encourager() deux fois."
              ],
              solution: py`
                def encourager():
                    print("Tu vas y arriver !")

                encourager()
                encourager()`
            },
            {
              type: "qcm",
              question: "Que va afficher ce code ?",
              code: py`
                def coucou():
                    print("Coucou")`,
              choix: ["Coucou", "Rien du tout", "Une erreur"],
              bonne: 1,
              explication: "La fonction est créée mais jamais appelée : il manque coucou() en dessous."
            }
          ]
        },
        {
          id: "parametres",
          titre: "Les paramètres",
          duree: 7,
          explication: "Un paramètre est une variable que la fonction reçoit quand on l'appelle. On peut en mettre plusieurs, séparés par des virgules.",
          exemple: py`
            def saluer(prenom):
                print(f"Bonjour {prenom} !")

            saluer("Lina")
            saluer("Tom")`,
          retenir: "la valeur entre parenthèses à l'appel remplit le paramètre.",
          exercices: [
            {
              type: "code",
              consigne: "Crée une fonction carre(n) qui affiche n * n. Appelle-la avec 4, puis avec 7.",
              attendu: "16\n49",
              exige: ["def"],
              tests: py`assert callable(carre), "Il faut une fonction nommée carre."`,
              indices: [
                "def carre(n): puis, décalé, print(n * n).",
                "Ensuite, sans décalage : carre(4) puis carre(7)."
              ],
              solution: py`
                def carre(n):
                    print(n * n)

                carre(4)
                carre(7)`
            },
            {
              type: "code",
              consigne: "Crée une fonction presenter(nom, age) qui affiche par exemple Lina a 14 ans. Appelle-la avec \"Lina\" et 14.",
              attendu: "Lina a 14 ans",
              exige: ["def"],
              tests: py`assert callable(presenter), "Il faut une fonction nommée presenter."`,
              indices: [
                "La fonction a deux paramètres : def presenter(nom, age):",
                "Dedans : print(f\"{nom} a {age} ans\"). Puis appelle presenter(\"Lina\", 14)."
              ],
              solution: py`
                def presenter(nom, age):
                    print(f"{nom} a {age} ans")

                presenter("Lina", 14)`
            }
          ]
        },
        {
          id: "return",
          titre: "Renvoyer une valeur",
          duree: 8,
          explication: "return renvoie un résultat à celui qui appelle la fonction. On peut alors le ranger dans une variable ou l'utiliser dans un calcul.",
          exemple: py`
            def double(n):
                return n * 2

            resultat = double(5)
            print(resultat)
            print(double(3) + 1)`,
          retenir: "print affiche, return renvoie. Une fonction s'arrête dès qu'elle rencontre return.",
          exercices: [
            {
              type: "code",
              consigne: "Écris une fonction triple(n) qui renvoie n multiplié par 3. Elle sera testée avec plusieurs valeurs.",
              depart: "def triple(n):\n",
              exige: ["return"],
              tests: py`
                for n, attendu in [(2, 6), (0, 0), (-4, -12), (10, 30)]:
                    r = triple(n)
                    assert r == attendu, f"triple({n}) renvoie {r!r}, on attendait {attendu}."`,
              indices: [
                "Sous def triple(n):, décale de 4 espaces et utilise return.",
                "Écris return n * 3."
              ],
              solution: py`
                def triple(n):
                    return n * 3`
            },
            {
              type: "code",
              consigne: "Écris une fonction est_pair(n) qui renvoie True si n est pair, et False sinon.",
              depart: "def est_pair(n):\n",
              exige: ["return"],
              tests: py`
                for n, attendu in [(4, True), (7, False), (0, True), (13, False)]:
                    r = est_pair(n)
                    assert r == attendu, f"est_pair({n}) renvoie {r!r}, on attendait {attendu}."`,
              indices: [
                "n est pair si n % 2 == 0. Cette comparaison vaut déjà True ou False.",
                "Écris simplement return n % 2 == 0."
              ],
              solution: py`
                def est_pair(n):
                    return n % 2 == 0`
            },
            {
              type: "qcm",
              question: "Que va afficher ce code ?",
              code: py`
                def dire(n):
                    print(n)

                x = dire(5)
                print(x)`,
              choix: ["5 puis 5", "5 puis None", "None puis None"],
              bonne: 1,
              explication: "dire affiche 5 mais ne renvoie rien. Une fonction sans return renvoie None, donc x vaut None."
            }
          ]
        },
        {
          id: "fonctions-listes",
          titre: "Fonctions et listes",
          duree: 8,
          explication: "Une fonction peut recevoir une liste, la parcourir avec une boucle, puis renvoyer un résultat.",
          exemple: py`
            def moyenne(notes):
                return sum(notes) / len(notes)

            print(moyenne([12, 15, 9]))`,
          retenir: "on peut utiliser une boucle et des if à l'intérieur d'une fonction.",
          exercices: [
            {
              type: "code",
              consigne: "Écris une fonction plus_grand(liste) qui renvoie le plus grand nombre de la liste, sans utiliser max().",
              depart: "def plus_grand(liste):\n",
              exige: ["for", "return"],
              interdit: ["max"],
              tests: py`
                for l, attendu in [([3, 9, 2], 9), ([5], 5), ([-4, -1, -7], -1), ([8, 8, 3], 8)]:
                    r = plus_grand(l)
                    assert r == attendu, f"plus_grand({l}) renvoie {r!r}, on attendait {attendu}."`,
              indices: [
                "Pars du premier élément : record = liste[0]. Puis parcours la liste et remplace record quand tu trouves plus grand.",
                "for n in liste: puis if n > record: record = n. Après la boucle : return record."
              ],
              solution: py`
                def plus_grand(liste):
                    record = liste[0]
                    for n in liste:
                        if n > record:
                            record = n
                    return record`
            },
            {
              type: "code",
              consigne: "Écris une fonction compter_voyelles(mot) qui renvoie le nombre de voyelles (a, e, i, o, u, y) du mot, écrit en minuscules.",
              depart: "def compter_voyelles(mot):\n",
              exige: ["return"],
              tests: py`
                for m, attendu in [("python", 2), ("tuply", 2), ("rythme", 2), ("bzz", 0)]:
                    r = compter_voyelles(m)
                    assert r == attendu, f"compter_voyelles({m!r}) renvoie {r!r}, on attendait {attendu}."`,
              indices: [
                "Pars d'un compteur à 0, parcours chaque lettre et teste if lettre in \"aeiouy\":",
                "Dans le if : compteur += 1. Après la boucle : return compteur."
              ],
              solution: py`
                def compter_voyelles(mot):
                    compteur = 0
                    for lettre in mot:
                        if lettre in "aeiouy":
                            compteur += 1
                    return compteur`
            }
          ]
        }
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      titre: "Fichiers et erreurs",
      sujet: "erreurs, try, except, fichiers",
      lecons: [
        {
          id: "lire-erreurs",
          titre: "Lire un message d'erreur",
          duree: 6,
          explication: "Une erreur n'est pas un échec : Python indique la ligne fautive et le type d'erreur. NameError : nom inconnu. TypeError : valeurs qui ne vont pas ensemble. SyntaxError : code mal écrit.",
          exemple: py`
            prix = 10
            print("Prix : " + str(prix))`,
          retenir: "lis toujours la dernière ligne du message : elle dit ce qui ne va pas.",
          exercices: [
            {
              type: "qcm",
              question: "Quelle erreur ce code va-t-il provoquer ?",
              code: py`print(age)`,
              choix: ["SyntaxError", "NameError", "TypeError"],
              bonne: 1,
              explication: "La variable age n'a jamais été créée : Python ne connaît pas ce nom, c'est une NameError."
            },
            {
              type: "code",
              consigne: "Corrige le bug : ce code doit afficher Prix : 10.",
              depart: py`
                prix = 10
                print("Prix : " + prix)`,
              attendu: "Prix : 10",
              indices: [
                "Clique sur Exécuter et lis l'erreur : on ne peut pas coller un texte et un nombre avec +.",
                "Transforme le nombre en texte : str(prix)."
              ],
              solution: py`
                prix = 10
                print("Prix : " + str(prix))`
            },
            {
              type: "code",
              consigne: "Corrige le bug : ce code doit afficher Gagné !",
              depart: py`
                score = 12
                if score > 10
                    print("Gagné !")`,
              attendu: "Gagné !",
              indices: [
                "Exécute le code : il manque quelque chose à la fin de la ligne du if.",
                "Ajoute les deux-points : if score > 10:"
              ],
              solution: py`
                score = 12
                if score > 10:
                    print("Gagné !")`
            }
          ]
        },
        {
          id: "try-except",
          titre: "Gérer les erreurs avec try",
          duree: 8,
          explication: "try essaie un bloc de code. Si une erreur survient, Python saute dans le bloc except au lieu d'arrêter le programme.",
          exemple: py`
            texte = "abc"
            try:
                n = int(texte)
                print("Nombre :", n)
            except ValueError:
                print("Ce n'est pas un nombre")`,
          retenir: "on indique après except le type d'erreur qu'on veut rattraper.",
          exercices: [
            {
              type: "code",
              consigne: "Écris une fonction convertir(texte) qui renvoie le nombre entier écrit dans le texte, ou 0 si ce n'est pas un nombre.",
              depart: "def convertir(texte):\n",
              exige: ["try", "except", "return"],
              tests: py`
                for t, attendu in [("42", 42), ("abc", 0), ("-7", -7), ("", 0)]:
                    r = convertir(t)
                    assert r == attendu, f"convertir({t!r}) renvoie {r!r}, on attendait {attendu}."`,
              indices: [
                "Dans un bloc try:, fais return int(texte). Dans except ValueError:, fais return 0.",
                "try: et except ValueError: sont décalés de 4 espaces dans la fonction, et leur return de 8 espaces."
              ],
              solution: py`
                def convertir(texte):
                    try:
                        return int(texte)
                    except ValueError:
                        return 0`
            },
            {
              type: "code",
              consigne: "Écris une fonction diviser(a, b) qui renvoie a / b, ou None si b vaut 0. Utilise try et except.",
              depart: "def diviser(a, b):\n",
              exige: ["try", "except"],
              tests: py`
                for a, b, attendu in [(10, 2, 5), (7, 0, None), (9, 3, 3), (0, 5, 0)]:
                    r = diviser(a, b)
                    assert r == attendu, f"diviser({a}, {b}) renvoie {r!r}, on attendait {attendu}."`,
              indices: [
                "Diviser par zéro provoque une ZeroDivisionError.",
                "try: return a / b puis except ZeroDivisionError: return None."
              ],
              solution: py`
                def diviser(a, b):
                    try:
                        return a / b
                    except ZeroDivisionError:
                        return None`
            }
          ]
        },
        {
          id: "ecrire-fichier",
          titre: "Écrire dans un fichier",
          duree: 7,
          explication: "open(nom, \"w\") ouvre un fichier pour y écrire. with ferme le fichier tout seul à la fin du bloc. Dans Tuply, les fichiers sont temporaires : ils disparaissent après l'exécution.",
          exemple: py`
            with open("message.txt", "w") as f:
                f.write("Bonjour fichier !")

            with open("message.txt") as f:
                print(f.read())`,
          retenir: "\"w\" écrit (et efface l'ancien contenu), sans rien on lit.",
          exercices: [
            {
              type: "code",
              consigne: "Écris trois lignes dans le fichier courses.txt : pain, lait et oeufs. Le code du dessous relit le fichier.",
              depart: py`
                # Écris ton code ici


                # Ne change pas ces lignes : elles relisent le fichier
                with open("courses.txt") as f:
                    print(f.read())`,
              attendu: "pain\nlait\noeufs",
              exige: ["open(", "write"],
              tests: py`
                contenu = open("courses.txt").read()
                assert contenu.split() == ["pain", "lait", "oeufs"], f"Le fichier contient {contenu!r}."`,
              indices: [
                "Ouvre le fichier en écriture : with open(\"courses.txt\", \"w\") as f:",
                "Dans le bloc, écris chaque ligne suivie d'un retour à la ligne : f.write(\"pain\\n\"), et de même pour les autres."
              ],
              solution: py`
                with open("courses.txt", "w") as f:
                    f.write("pain\n")
                    f.write("lait\n")
                    f.write("oeufs\n")

                # Ne change pas ces lignes : elles relisent le fichier
                with open("courses.txt") as f:
                    print(f.read())`
            },
            {
              type: "qcm",
              question: "Que contient le fichier après ce code ?",
              code: py`
                with open("a.txt", "w") as f:
                    f.write("un")
                with open("a.txt", "w") as f:
                    f.write("deux")`,
              choix: ["un", "deux", "undeux"],
              bonne: 1,
              explication: "Le mode \"w\" efface le fichier avant d'écrire. Pour ajouter à la fin, on utilise le mode \"a\"."
            }
          ]
        },
        {
          id: "lire-fichier",
          titre: "Lire un fichier",
          duree: 7,
          explication: "Une boucle for sur un fichier ouvert donne ses lignes une par une. strip() enlève le retour à la ligne à la fin de chaque ligne.",
          exemple: py`
            with open("animaux.txt", "w") as f:
                f.write("chat\nchien\n")

            with open("animaux.txt") as f:
                for ligne in f:
                    print("-", ligne.strip())`,
          retenir: "chaque ligne lue est un texte : utilise int() pour la transformer en nombre.",
          exercices: [
            {
              type: "code",
              consigne: "Le fichier scores.txt contient un score par ligne. Lis-le et affiche la somme des scores.",
              depart: py`
                # Ne change pas ces lignes : elles créent le fichier
                with open("scores.txt", "w") as f:
                    f.write("12\n7\n20\n")

                total = 0
                # Écris ton code ici
              ` + "\n",
              attendu: "39",
              exige: ["open(", "for"],
              indices: [
                "Ouvre le fichier avec with open(\"scores.txt\") as f: puis fais une boucle for ligne in f:",
                "Dans la boucle : total += int(ligne). Après le bloc, sans décalage : print(total)."
              ],
              solution: py`
                # Ne change pas ces lignes : elles créent le fichier
                with open("scores.txt", "w") as f:
                    f.write("12\n7\n20\n")

                total = 0
                with open("scores.txt") as f:
                    for ligne in f:
                        total += int(ligne)
                print(total)`
            }
          ]
        }
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      titre: "Mini-projet final",
      sujet: "un carnet de notes, étape par étape",
      lecons: [
        {
          id: "projet-moyenne",
          titre: "Carnet de notes : la moyenne",
          duree: 8,
          explication: "Dans ce projet, tu construis un carnet de notes en 4 étapes. Les notes de chaque élève sont rangées dans un dictionnaire. Pour commencer, il faut calculer une moyenne.",
          exemple: py`
            eleves = {
                "Lina": [12, 15, 17],
                "Tom": [9, 11, 8],
                "Sami": [14, 13, 16],
            }
            print(eleves["Lina"])
            print(round(14.666, 1))`,
          retenir: "round(nombre, 1) arrondit à un chiffre après la virgule.",
          exercices: [
            {
              type: "code",
              consigne: "Écris une fonction moyenne(notes) qui renvoie la moyenne des notes, arrondie à un chiffre après la virgule.",
              depart: "def moyenne(notes):\n",
              exige: ["return", "round"],
              tests: py`
                for l, attendu in [([12, 15, 17], 14.7), ([10], 10), ([9, 11, 8], 9.3), ([14, 13, 16], 14.3)]:
                    r = moyenne(l)
                    assert r == attendu, f"moyenne({l}) renvoie {r!r}, on attendait {attendu}."`,
              indices: [
                "La moyenne, c'est sum(notes) / len(notes).",
                "Écris return round(sum(notes) / len(notes), 1)."
              ],
              solution: py`
                def moyenne(notes):
                    return round(sum(notes) / len(notes), 1)`
            }
          ]
        },
        {
          id: "projet-mention",
          titre: "Carnet de notes : la mention",
          duree: 8,
          explication: "Deuxième étape : à partir d'une moyenne, on donne une mention. On utilise if, elif et else, du cas le plus haut au plus bas.",
          exemple: py`
            moy = 14.7
            if moy >= 14:
                print("Au moins Bien")`,
          retenir: "teste les conditions de la plus haute à la plus basse.",
          exercices: [
            {
              type: "code",
              consigne: "Écris une fonction mention(moy) qui renvoie : Très bien à partir de 16, Bien à partir de 14, Assez bien à partir de 12, Passable à partir de 10, et Insuffisant en dessous.",
              depart: "def mention(moy):\n",
              exige: ["if", "elif", "return"],
              tests: py`
                cas = [(17, "Très bien"), (16, "Très bien"), (14.7, "Bien"), (12, "Assez bien"),
                       (10.5, "Passable"), (9.3, "Insuffisant")]
                for m, attendu in cas:
                    r = mention(m)
                    assert r == attendu, f"mention({m}) renvoie {r!r}, on attendait {attendu!r}."`,
              indices: [
                "Commence par if moy >= 16: return \"Très bien\", puis des elif pour 14, 12 et 10.",
                "Termine par else: return \"Insuffisant\". Attention à l'orthographe exacte des mentions."
              ],
              solution: py`
                def mention(moy):
                    if moy >= 16:
                        return "Très bien"
                    elif moy >= 14:
                        return "Bien"
                    elif moy >= 12:
                        return "Assez bien"
                    elif moy >= 10:
                        return "Passable"
                    else:
                        return "Insuffisant"`
            }
          ]
        },
        {
          id: "projet-bulletin",
          titre: "Carnet de notes : le bulletin",
          duree: 8,
          explication: "Troisième étape : on assemble tout. Les fonctions des étapes précédentes sont déjà écrites. Il reste à parcourir le dictionnaire pour afficher le bulletin.",
          exemple: py`
            eleves = {"Lina": [12, 15, 17]}
            for nom, notes in eleves.items():
                print(nom, notes)`,
          retenir: "on peut appeler une fonction à l'intérieur d'une f-string.",
          exercices: [
            {
              type: "code",
              consigne: "Pour chaque élève, affiche une ligne comme Lina : 14.7 (Bien)",
              depart: py`
                def moyenne(notes):
                    return round(sum(notes) / len(notes), 1)

                def mention(moy):
                    if moy >= 16:
                        return "Très bien"
                    elif moy >= 14:
                        return "Bien"
                    elif moy >= 12:
                        return "Assez bien"
                    elif moy >= 10:
                        return "Passable"
                    else:
                        return "Insuffisant"

                eleves = {
                    "Lina": [12, 15, 17],
                    "Tom": [9, 11, 8],
                    "Sami": [14, 13, 16],
                }

                # Écris ton code ici
              ` + "\n",
              attendu: "Lina : 14.7 (Bien)\nTom : 9.3 (Insuffisant)\nSami : 14.3 (Bien)",
              exige: ["for", "items"],
              indices: [
                "Parcours le dictionnaire avec for nom, notes in eleves.items(): et calcule moy = moyenne(notes).",
                "Puis print(f\"{nom} : {moy} ({mention(moy)})\")."
              ],
              solution: py`
                def moyenne(notes):
                    return round(sum(notes) / len(notes), 1)

                def mention(moy):
                    if moy >= 16:
                        return "Très bien"
                    elif moy >= 14:
                        return "Bien"
                    elif moy >= 12:
                        return "Assez bien"
                    elif moy >= 10:
                        return "Passable"
                    else:
                        return "Insuffisant"

                eleves = {
                    "Lina": [12, 15, 17],
                    "Tom": [9, 11, 8],
                    "Sami": [14, 13, 16],
                }

                for nom, notes in eleves.items():
                    moy = moyenne(notes)
                    print(f"{nom} : {moy} ({mention(moy)})")`
            }
          ]
        },
        {
          id: "projet-sauvegarde",
          titre: "Carnet de notes : la sauvegarde",
          duree: 8,
          explication: "Dernière étape : on enregistre le bulletin dans un fichier, pour pouvoir le relire plus tard. Bravo, tu as construit un vrai petit programme !",
          exemple: py`
            with open("test.txt", "w") as f:
                f.write("Ligne 1\n")
            print(open("test.txt").read())`,
          retenir: "un programme utile combine des données, des fonctions, des boucles et des fichiers.",
          exercices: [
            {
              type: "code",
              consigne: "Écris chaque ligne du bulletin (comme Lina : 14.7 (Bien)) dans le fichier bulletin.txt, une par ligne. Le code du bas relit le fichier.",
              depart: py`
                def moyenne(notes):
                    return round(sum(notes) / len(notes), 1)

                def mention(moy):
                    if moy >= 16:
                        return "Très bien"
                    elif moy >= 14:
                        return "Bien"
                    elif moy >= 12:
                        return "Assez bien"
                    elif moy >= 10:
                        return "Passable"
                    else:
                        return "Insuffisant"

                eleves = {
                    "Lina": [12, 15, 17],
                    "Tom": [9, 11, 8],
                    "Sami": [14, 13, 16],
                }

                # Écris ton code ici


                # Ne change pas ces lignes : elles relisent le fichier
                with open("bulletin.txt") as f:
                    print(f.read())`,
              attendu: "Lina : 14.7 (Bien)\nTom : 9.3 (Insuffisant)\nSami : 14.3 (Bien)",
              exige: ["open(", "write", "for"],
              tests: py`
                lignes = open("bulletin.txt").read().strip().split("\n")
                assert len(lignes) == 3, f"Le fichier doit contenir 3 lignes, il en contient {len(lignes)}."`,
              indices: [
                "Ouvre bulletin.txt en écriture avec with open(\"bulletin.txt\", \"w\") as f:, puis place ta boucle for à l'intérieur.",
                "Dans la boucle : moy = moyenne(notes) puis f.write(f\"{nom} : {moy} ({mention(moy)})\\n\")."
              ],
              solution: py`
                def moyenne(notes):
                    return round(sum(notes) / len(notes), 1)

                def mention(moy):
                    if moy >= 16:
                        return "Très bien"
                    elif moy >= 14:
                        return "Bien"
                    elif moy >= 12:
                        return "Assez bien"
                    elif moy >= 10:
                        return "Passable"
                    else:
                        return "Insuffisant"

                eleves = {
                    "Lina": [12, 15, 17],
                    "Tom": [9, 11, 8],
                    "Sami": [14, 13, 16],
                }

                with open("bulletin.txt", "w") as f:
                    for nom, notes in eleves.items():
                        moy = moyenne(notes)
                        f.write(f"{nom} : {moy} ({mention(moy)})\n")

                # Ne change pas ces lignes : elles relisent le fichier
                with open("bulletin.txt") as f:
                    print(f.read())`
            }
          ]
        }
      ]
    }
  ]
};
