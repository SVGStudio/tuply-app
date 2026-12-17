/*
  Tuply : modules avancés (Tuply Plus)

  Même format que content/bases-python.js (voir le mode d'emploi en haut de ce fichier).
  Ces modules s'ajoutent après le parcours « Bases de Python ».
  Ils ne sont ouverts que si Tuply Plus est actif (pour l'instant : l'aperçu de démo du profil).
*/

window.TUPLY_AVANCES = {
  modules: [
    /* ------------------------------------------------------------------ */
    {
      titre: "Programmation objet",
      sujet: "classes, méthodes, héritage",
      lecons: [
        {
          id: "plus-classes",
          titre: "Créer une classe",
          duree: 7,
          notions: ["class"],
          etapes: [
            { texte: "Une classe est un modèle pour fabriquer des objets. La méthode __init__ s'exécute à la création de l'objet et range ses informations dans self.", code: py`
            class Chat:
                def __init__(self, nom, age):
                    self.nom = nom
                    self.age = age

            minou = Chat("Minou", 3)
            print(minou.nom)
            print(minou.age)` },
            { texte: "Vérifie.", quiz: { question: "Dans minou = Chat(\"Minou\", 3), que vaut minou.age ?", choix: ["3", "\"Minou\"", "Chat"], bonne: 0, explication: "Le deuxième argument remplit age dans __init__.", aide: "Regarde l'ordre des paramètres de __init__." } }
          ],
          retenir: "self désigne l'objet lui-même : self.nom est le nom de CE chat.",
          exercices: [
            {
              type: "code",
              consigne: "Crée une classe Livre avec un titre et un auteur. Crée le livre « Le Petit Prince » de « Saint-Exupéry », puis affiche son titre.",
              depart: py`
                class Livre:
                    def __init__(self, titre, auteur):
                        # range titre et auteur dans self


                livre = Livre("Le Petit Prince", "Saint-Exupéry")
              `,
              attendu: "Le Petit Prince",
              exige: ["class", "self.titre"],
              tests: py`assert livre.auteur == "Saint-Exupéry", "Le livre doit aussi garder son auteur dans self.auteur."`,
              indices: [
                "Dans __init__, écris self.titre = titre, puis la même chose pour l'auteur.",
                "Après la création du livre, affiche livre.titre avec print."
              ],
              solution: py`
                class Livre:
                    def __init__(self, titre, auteur):
                        self.titre = titre
                        self.auteur = auteur

                livre = Livre("Le Petit Prince", "Saint-Exupéry")
                print(livre.titre)`
            },
            {
              type: "code",
              consigne: "Crée une classe Point avec x et y. Crée le point p = Point(3, 4) et affiche x + y.",
              attendu: "7",
              exige: ["class"],
              tests: py`assert p.x == 3 and p.y == 4, "p doit avoir x = 3 et y = 4."`,
              indices: [
                "Écris class Point: puis def __init__(self, x, y): avec self.x = x et self.y = y.",
                "Ensuite p = Point(3, 4) et print(p.x + p.y)."
              ],
              solution: py`
                class Point:
                    def __init__(self, x, y):
                        self.x = x
                        self.y = y

                p = Point(3, 4)
                print(p.x + p.y)`
            },
            {
              type: "qcm",
              question: "Que va afficher ce code ?",
              code: py`
                class Chien:
                    def __init__(self, nom):
                        self.nom = nom

                a = Chien("Rex")
                b = Chien("Pif")
                print(a.nom)`,
              choix: ["Rex", "Pif", "Chien"],
              bonne: 0,
              explication: "Chaque objet garde ses propres informations : a s'appelle Rex, b s'appelle Pif."
            }
          ]
        },
        {
          id: "plus-methodes",
          titre: "Les méthodes",
          duree: 7,
          notions: ["pass"],
          etapes: [
            { texte: "Une méthode est une fonction rangée dans une classe. Elle reçoit toujours self en premier : elle peut donc lire et modifier les informations de l'objet.", code: py`
            class Compteur:
                def __init__(self):
                    self.valeur = 0

                def ajouter(self):
                    self.valeur += 1

            c = Compteur()
            c.ajouter()
            c.ajouter()
            print(c.valeur)` },
            { texte: "Vérifie.", quiz: { question: "Comment appelle-t-on la méthode ajouter de l'objet c ?", choix: ["c.ajouter()", "ajouter(c)", "Compteur.ajouter"], bonne: 0, explication: "On appelle une méthode avec un point : objet.methode().", aide: "Relis le « À retenir »." } }
          ],
          retenir: "on appelle une méthode avec un point : objet.methode().",
          exercices: [
            {
              type: "code",
              consigne: "Ajoute à la classe Rectangle une méthode aire qui renvoie largeur × hauteur. Le programme doit afficher 15.",
              depart: py`
                class Rectangle:
                    def __init__(self, largeur, hauteur):
                        self.largeur = largeur
                        self.hauteur = hauteur

                    # ajoute la méthode aire ici


                r = Rectangle(5, 3)
                print(r.aire())
              `,
              attendu: "15",
              tests: py`assert Rectangle(2, 4).aire() == 8, "aire doit renvoyer largeur * hauteur, avec return."`,
              indices: [
                "Écris def aire(self): au même niveau que __init__.",
                "Dans la méthode : return self.largeur * self.hauteur"
              ],
              solution: py`
                class Rectangle:
                    def __init__(self, largeur, hauteur):
                        self.largeur = largeur
                        self.hauteur = hauteur

                    def aire(self):
                        return self.largeur * self.hauteur

                r = Rectangle(5, 3)
                print(r.aire())`
            },
            {
              type: "code",
              consigne: "Complète la classe Tirelire : deposer(montant) ajoute le montant au solde. Dépose 10 puis 5, et affiche le solde.",
              depart: py`
                class Tirelire:
                    def __init__(self):
                        self.solde = 0

                    def deposer(self, montant):
                        pass


                t = Tirelire()
              `,
              attendu: "15",
              tests: py`
                t2 = Tirelire()
                t2.deposer(7)
                assert t2.solde == 7, "deposer doit ajouter le montant à self.solde."`,
              indices: [
                "Remplace pass par self.solde += montant.",
                "Puis t.deposer(10), t.deposer(5) et print(t.solde)."
              ],
              solution: py`
                class Tirelire:
                    def __init__(self):
                        self.solde = 0

                    def deposer(self, montant):
                        self.solde += montant

                t = Tirelire()
                t.deposer(10)
                t.deposer(5)
                print(t.solde)`
            },
            {
              type: "qcm",
              question: "Pourquoi ce code plante-t-il ?",
              code: py`
                class Lampe:
                    def allumer():
                        print("Lumière !")

                Lampe().allumer()`,
              choix: ["Il manque self dans allumer", "Il manque __init__", "print est interdit dans une classe"],
              bonne: 0,
              explication: "Une méthode reçoit toujours l'objet en premier : il faut écrire def allumer(self). __init__, lui, est facultatif."
            }
          ]
        },
        {
          id: "plus-heritage",
          titre: "L'héritage",
          duree: 8,
          notions: [],
          etapes: [
            { texte: "Une classe peut hériter d'une autre : elle récupère toutes ses méthodes, et peut en remplacer certaines. On écrit la classe parente entre parenthèses.", code: py`
            class Animal:
                def __init__(self, nom):
                    self.nom = nom

                def parler(self):
                    return "..."

            class Chat(Animal):
                def parler(self):
                    return "Miaou"

            felix = Chat("Félix")
            print(felix.nom, "dit", felix.parler())` },
            { texte: "Vérifie.", quiz: { question: "Dans class Chat(Animal), qui est la classe parente ?", choix: ["Animal", "Chat", "Aucune"], bonne: 0, explication: "La classe entre parenthèses est le parent : Chat hérite d'Animal.", aide: "Le parent est écrit entre parenthèses." } }
          ],
          retenir: "class Enfant(Parent) : l'enfant a tout ce qu'a le parent, en plus de ses propres méthodes.",
          exercices: [
            {
              type: "code",
              consigne: "Crée une classe Chien qui hérite d'Animal et dont la méthode parler renvoie « Wouf ». Le programme doit afficher Rex dit Wouf.",
              depart: py`
                class Animal:
                    def __init__(self, nom):
                        self.nom = nom

                    def parler(self):
                        return "..."

                # crée la classe Chien ici


                rex = Chien("Rex")
                print(rex.nom, "dit", rex.parler())
              `,
              attendu: "Rex dit Wouf",
              exige: ["Chien(Animal)"],
              indices: [
                "Écris class Chien(Animal): puis, décalée, une méthode parler(self).",
                "La méthode contient seulement : return \"Wouf\". Pas besoin de __init__, il vient d'Animal."
              ],
              solution: py`
                class Animal:
                    def __init__(self, nom):
                        self.nom = nom

                    def parler(self):
                        return "..."

                class Chien(Animal):
                    def parler(self):
                        return "Wouf"

                rex = Chien("Rex")
                print(rex.nom, "dit", rex.parler())`
            },
            {
              type: "code",
              consigne: "Parcours la liste animaux avec une boucle et affiche ce que dit chaque animal, un par ligne.",
              depart: py`
                class Animal:
                    def parler(self):
                        return "..."

                class Chat(Animal):
                    def parler(self):
                        return "Miaou"

                class Vache(Animal):
                    def parler(self):
                        return "Meuh"

                animaux = [Chat(), Vache(), Chat()]
              `,
              attendu: "Miaou\nMeuh\nMiaou",
              exige: ["for"],
              indices: [
                "for a in animaux: parcourt chaque objet de la liste.",
                "Dans la boucle : print(a.parler())"
              ],
              solution: py`
                class Animal:
                    def parler(self):
                        return "..."

                class Chat(Animal):
                    def parler(self):
                        return "Miaou"

                class Vache(Animal):
                    def parler(self):
                        return "Meuh"

                animaux = [Chat(), Vache(), Chat()]
                for a in animaux:
                    print(a.parler())`
            },
            {
              type: "qcm",
              question: "Que va afficher ce code ?",
              code: py`
                class Vehicule:
                    def roues(self):
                        return 4

                class Moto(Vehicule):
                    def roues(self):
                        return 2

                class Voiture(Vehicule):
                    pass

                print(Voiture().roues())`,
              choix: ["2", "4", "Une erreur"],
              bonne: 1,
              explication: "Voiture ne remplace pas roues : elle utilise celle de Vehicule, qui renvoie 4."
            }
          ]
        }
      ]
    },

    /* ------------------------------------------------------------------ */
    {
      titre: "Projets guidés",
      sujet: "quiz, budget, jeu du nombre",
      lecons: [
        {
          id: "plus-projet-quiz",
          titre: "Projet : un quiz",
          duree: 8,
          notions: [],
          etapes: [
            { texte: "On assemble tout ce qu'on sait pour faire un vrai petit programme : une liste de questions, une boucle, un score. Ici les réponses du joueur sont déjà écrites dans une liste.", code: py`
            questions = [("2 + 2 ?", "4"), ("Capitale de la France ?", "Paris")]
            reponses = ["4", "Lyon"]
            score = 0
            for i in range(len(questions)):
                q, bonne = questions[i]
                if reponses[i] == bonne:
                    score += 1
            print("Score :", score, "/", len(questions))` },
            { texte: "Vérifie.", quiz: { question: "Dans l'exemple, quel score est affiché ?", choix: ["1 / 2", "2 / 2", "0 / 2"], bonne: 0, explication: "Seule la réponse 4 est juste : Lyon n'est pas la capitale.", aide: "Compare chaque réponse à la bonne." } }
          ],
          retenir: "un projet, c'est des petites briques connues mises bout à bout.",
          exercices: [
            {
              type: "code",
              consigne: "Calcule le score : +1 pour chaque réponse égale à la bonne réponse. Affiche Score : 2 / 3.",
              depart: py`
                bonnes = ["4", "Paris", "bleu"]
                reponses = ["4", "Lyon", "bleu"]
                score = 0
                # compte les bonnes réponses

              `,
              attendu: "Score : 2 / 3",
              exige: ["for"],
              indices: [
                "for i in range(len(bonnes)): puis compare reponses[i] et bonnes[i].",
                "Si elles sont égales, score += 1. À la fin : print(\"Score :\", score, \"/\", len(bonnes))"
              ],
              solution: py`
                bonnes = ["4", "Paris", "bleu"]
                reponses = ["4", "Lyon", "bleu"]
                score = 0
                for i in range(len(bonnes)):
                    if reponses[i] == bonnes[i]:
                        score += 1
                print("Score :", score, "/", len(bonnes))`
            },
            {
              type: "code",
              consigne: "Écris une fonction mention(score, total) qui renvoie « Bravo » si au moins la moitié est juste, sinon « Courage ». Affiche mention(2, 3) puis mention(1, 3).",
              attendu: "Bravo\nCourage",
              exige: ["def", "return"],
              tests: py`
                assert mention(5, 10) == "Bravo", "Pile la moitié, c'est Bravo."
                assert mention(0, 4) == "Courage"`,
              indices: [
                "Compare score * 2 et total : si score * 2 >= total, c'est au moins la moitié.",
                "if score * 2 >= total: return \"Bravo\" puis return \"Courage\" en dessous."
              ],
              solution: py`
                def mention(score, total):
                    if score * 2 >= total:
                        return "Bravo"
                    return "Courage"

                print(mention(2, 3))
                print(mention(1, 3))`
            },
            {
              type: "qcm",
              question: "Pour ranger une question avec sa bonne réponse, que choisir ?",
              choix: ["Un tuple (question, réponse)", "Deux print à la suite", "Une boucle while"],
              bonne: 0,
              explication: "Un tuple garde les deux ensemble, et on les récupère d'un coup : q, bonne = questions[i]."
            }
          ]
        },
        {
          id: "plus-projet-budget",
          titre: "Projet : un budget",
          duree: 8,
          notions: [],
          etapes: [
            { texte: "Un dictionnaire est parfait pour suivre des dépenses par catégorie. On additionne, on compare, et on affiche un bilan clair.", code: py`
            depenses = {"courses": 45, "sorties": 20, "transport": 15}
            total = sum(depenses.values())
            print("Total :", total, "€")
            for cat, montant in depenses.items():
                print(cat, ":", montant)` },
            { texte: "Vérifie.", quiz: { question: "Dans l'exemple, quel total est affiché ?", choix: ["80 €", "45 €", "3 €"], bonne: 0, explication: "45 + 20 + 15 = 80.", aide: "Additionne les trois valeurs." } }
          ],
          retenir: "sum(d.values()) additionne toutes les valeurs d'un dictionnaire.",
          exercices: [
            {
              type: "code",
              consigne: "Ajoute 12 € à la catégorie sorties, puis affiche le total des dépenses.",
              depart: py`
                depenses = {"courses": 45, "sorties": 20, "transport": 15}
              `,
              attendu: "92",
              tests: py`assert depenses["sorties"] == 32, "La catégorie sorties doit passer à 32."`,
              indices: [
                "depenses[\"sorties\"] += 12 ajoute 12 à la valeur existante.",
                "Puis print(sum(depenses.values()))"
              ],
              solution: py`
                depenses = {"courses": 45, "sorties": 20, "transport": 15}
                depenses["sorties"] += 12
                print(sum(depenses.values()))`
            },
            {
              type: "code",
              consigne: "Trouve la catégorie où tu dépenses le plus, et affiche son nom.",
              depart: py`
                depenses = {"courses": 45, "sorties": 60, "transport": 15}
                plus_grosse = ""
                maxi = 0
              `,
              attendu: "sorties",
              exige: ["for"],
              interdit: ["max("],
              indices: [
                "Parcours for cat, montant in depenses.items(): et compare montant à maxi.",
                "Si montant > maxi : maxi = montant et plus_grosse = cat. Affiche plus_grosse à la fin."
              ],
              solution: py`
                depenses = {"courses": 45, "sorties": 60, "transport": 15}
                plus_grosse = ""
                maxi = 0
                for cat, montant in depenses.items():
                    if montant > maxi:
                        maxi = montant
                        plus_grosse = cat
                print(plus_grosse)`
            },
            {
              type: "qcm",
              question: "Que va afficher ce code ?",
              code: py`
                budget = 100
                depenses = {"a": 30, "b": 50}
                print(budget - sum(depenses.values()))`,
              choix: ["20", "80", "100"],
              bonne: 0,
              explication: "Les dépenses font 30 + 50 = 80, et il reste 100 - 80 = 20."
            }
          ]
        },
        {
          id: "plus-projet-jeu",
          titre: "Projet : le nombre mystère",
          duree: 9,
          notions: [],
          etapes: [
            { texte: "Le jeu : deviner un nombre, avec « plus grand » ou « plus petit » à chaque essai. Les essais du joueur sont déjà dans une liste, et la boucle s'arrête dès qu'il trouve.", code: py`
            mystere = 42
            essais = [50, 30, 42]
            for n in essais:
                if n < mystere:
                    print(n, ": plus grand")
                elif n > mystere:
                    print(n, ": plus petit")
                else:
                    print(n, ": gagné !")
                    break` },
            { texte: "Vérifie.", quiz: { question: "Dans l'exemple, combien de lignes sont affichées ?", choix: ["3", "2", "1"], bonne: 0, explication: "50 (plus petit), 30 (plus grand), puis 42 : gagné, et break.", aide: "Suis chaque essai." } }
          ],
          retenir: "break arrête la boucle tout de suite, dès que c'est gagné.",
          exercices: [
            {
              type: "code",
              consigne: "Pour chaque essai, affiche plus grand, plus petit ou gagné, et arrête-toi dès que c'est gagné.",
              depart: py`
                mystere = 7
                essais = [3, 9, 7, 5]
              `,
              attendu: "plus grand\nplus petit\ngagné",
              exige: ["for", "break"],
              indices: [
                "for n in essais: puis if n < mystere / elif n > mystere / else.",
                "Dans le else : print(\"gagné\") puis break, pour ne pas tester le 5."
              ],
              solution: py`
                mystere = 7
                essais = [3, 9, 7, 5]
                for n in essais:
                    if n < mystere:
                        print("plus grand")
                    elif n > mystere:
                        print("plus petit")
                    else:
                        print("gagné")
                        break`
            },
            {
              type: "code",
              consigne: "Compte en combien d'essais le joueur trouve le nombre, et affiche Trouvé en 3 essais.",
              depart: py`
                mystere = 12
                essais = [20, 10, 12, 15]
                nb = 0
              `,
              attendu: "Trouvé en 3 essais",
              exige: ["for"],
              indices: [
                "Dans la boucle, ajoute 1 à nb à chaque essai, puis break si n == mystere.",
                "Après la boucle : print(\"Trouvé en\", nb, \"essais\")"
              ],
              solution: py`
                mystere = 12
                essais = [20, 10, 12, 15]
                nb = 0
                for n in essais:
                    nb += 1
                    if n == mystere:
                        break
                print("Trouvé en", nb, "essais")`
            },
            {
              type: "qcm",
              question: "Le nombre est entre 1 et 100. Quelle est la meilleure stratégie ?",
              choix: ["Commencer par 50, puis couper en deux", "Essayer 1, 2, 3… dans l'ordre", "Choisir au hasard à chaque fois"],
              bonne: 0,
              explication: "Couper en deux élimine la moitié des nombres à chaque essai : 7 essais suffisent toujours. C'est la recherche par dichotomie."
            }
          ]
        }
      ]
    }
  ]
};
