/*
  Tuply : défis (onglet Défis)

  Un défi est débloqué quand la leçon indiquée dans « lecon » est terminée.
  Chaque jour, l'application propose 3 activités : d'abord les exercices à réviser,
  puis des défis tirés au hasard parmi ceux débloqués.

  Deux genres de défis :
    genre: "predire"  un QCM : prédire ce qu'affiche un code (mêmes champs qu'un QCM de leçon)
    genre: "bug"      un exercice de code : corriger un programme (mêmes champs qu'un exercice de code)

  Chaque défi a un « id » unique, qui sert à retenir les défis réussis.
  La fonction py`...` est définie dans bases-python.js (chargé avant ce fichier).
*/
window.TUPLY_DEFIS = [
  /* ---- Premiers pas ---- */
  {
    id: "d-print-1", lecon: "print", genre: "bug", type: "code",
    consigne: "Corrige le bug : ce code doit afficher Bonjour.",
    depart: py`print(Bonjour)`,
    attendu: "Bonjour",
    indices: ["Exécute le code : Python croit que Bonjour est un nom de variable.", "Un texte s'écrit entre guillemets : print(\"Bonjour\")."],
    solution: py`print("Bonjour")`
  },
  {
    id: "d-calculs-1", lecon: "calculs", genre: "predire", type: "qcm",
    question: "Que va afficher ce code ?",
    code: py`print(17 % 5)`,
    choix: ["3", "2", "3.4"],
    bonne: 1,
    explication: "% donne le reste de la division : 17 = 3 × 5 + 2."
  },
  {
    id: "d-calculs-2", lecon: "calculs", genre: "predire", type: "qcm",
    question: "Que va afficher ce code ?",
    code: py`print(2 + 3 * 4)`,
    choix: ["20", "14", "24"],
    bonne: 1,
    explication: "Comme en maths, la multiplication passe avant l'addition : 3 × 4 = 12, puis 2 + 12 = 14."
  },
  {
    id: "d-variables-1", lecon: "variables", genre: "predire", type: "qcm",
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
    id: "d-variables-2", lecon: "variables", genre: "bug", type: "code",
    consigne: "Corrige le bug : ce code doit afficher 30.",
    depart: py`
      largeur = 5
      hauteur = 6
      print(Largeur * hauteur)`,
    attendu: "30",
    indices: ["Lis l'erreur : Python ne connaît pas un des noms.", "Python fait la différence entre majuscules et minuscules : écris largeur."],
    solution: py`
      largeur = 5
      hauteur = 6
      print(largeur * hauteur)`
  },
  {
    id: "d-textes-1", lecon: "textes", genre: "bug", type: "code",
    consigne: "Corrige le bug : ce code doit afficher Tom a 12 ans.",
    depart: py`
      nom = "Tom"
      age = 12
      print("{nom} a {age} ans")`,
    attendu: "Tom a 12 ans",
    indices: ["Les accolades ne sont remplacées que dans une f-string.", "Ajoute un f juste avant les guillemets : print(f\"{nom} a {age} ans\")."],
    solution: py`
      nom = "Tom"
      age = 12
      print(f"{nom} a {age} ans")`
  },
  {
    id: "d-types-1", lecon: "types", genre: "predire", type: "qcm",
    question: "Que va afficher ce code ?",
    code: py`print(int("7") + 3)`,
    choix: ["73", "10", "Une erreur"],
    bonne: 1,
    explication: "int(\"7\") transforme le texte en nombre 7, donc 7 + 3 = 10."
  },

  /* ---- Décisions ---- */
  {
    id: "d-if-1", lecon: "if-else", genre: "bug", type: "code",
    consigne: "Corrige le bug : ce code doit afficher Gelé.",
    depart: py`
      temperature = -3
      if temperature < 0:
      print("Gelé")`,
    attendu: "Gelé",
    indices: ["Lis l'erreur : il manque quelque chose devant print.", "Décale print de 4 espaces (touche Tab)."],
    solution: py`
      temperature = -3
      if temperature < 0:
          print("Gelé")`
  },
  {
    id: "d-if-2", lecon: "if-else", genre: "bug", type: "code",
    consigne: "Corrige le bug : ce code doit afficher Égalité.",
    depart: py`
      a = 4
      b = 4
      if a = b:
          print("Égalité")`,
    attendu: "Égalité",
    indices: ["Dans une condition, on compare deux valeurs.", "Pour comparer, il faut deux signes égal : if a == b:"],
    solution: py`
      a = 4
      b = 4
      if a == b:
          print("Égalité")`
  },
  {
    id: "d-elif-1", lecon: "elif", genre: "bug", type: "code",
    consigne: "Corrige le bug : avec age = 70, ce code doit afficher Senior. Change l'ordre des conditions.",
    depart: py`
      age = 70
      if age >= 18:
          print("Adulte")
      elif age >= 65:
          print("Senior")
      else:
          print("Enfant")`,
    attendu: "Senior",
    exige: ["elif"],
    indices: ["70 est plus grand que 18 : la première condition est déjà vraie, Python ne va pas plus loin.", "Teste d'abord age >= 65, puis elif age >= 18."],
    solution: py`
      age = 70
      if age >= 65:
          print("Senior")
      elif age >= 18:
          print("Adulte")
      else:
          print("Enfant")`
  },
  {
    id: "d-logique-1", lecon: "logique", genre: "predire", type: "qcm",
    question: "Que va afficher ce code ?",
    code: py`
      pluie = False
      vent = True
      print(pluie or vent)`,
    choix: ["True", "False"],
    bonne: 0,
    explication: "Avec or, il suffit qu'une des deux soit vraie : vent vaut True."
  },
  {
    id: "d-logique-2", lecon: "logique", genre: "predire", type: "qcm",
    question: "Que va afficher ce code ?",
    code: py`print(not (3 > 5))`,
    choix: ["True", "False"],
    bonne: 0,
    explication: "3 > 5 est faux, et not inverse : le résultat est True."
  },

  /* ---- Boucles ---- */
  {
    id: "d-range-1", lecon: "range", genre: "predire", type: "qcm",
    question: "Que va afficher ce code ?",
    code: py`
      for i in range(2, 5):
          print(i)`,
    choix: ["2, 3, 4", "2, 3, 4, 5", "3, 4, 5"],
    bonne: 0,
    explication: "range(2, 5) commence à 2 et s'arrête juste avant 5."
  },
  {
    id: "d-for-1", lecon: "boucles-for", genre: "bug", type: "code",
    consigne: "Corrige le bug : ce code doit afficher chaque couleur sur une ligne.",
    depart: py`
      couleurs = ["rouge", "vert", "bleu"]
      for c in couleurs
          print(c)`,
    attendu: "rouge\nvert\nbleu",
    indices: ["Lis l'erreur : il manque un caractère à la fin de la ligne du for.", "Ajoute les deux-points : for c in couleurs:"],
    solution: py`
      couleurs = ["rouge", "vert", "bleu"]
      for c in couleurs:
          print(c)`
  },
  {
    id: "d-accumuler-1", lecon: "accumuler", genre: "bug", type: "code",
    consigne: "Corrige le bug : ce code doit afficher le total, 60, une seule fois.",
    depart: py`
      total = 0
      for prix in [10, 20, 30]:
          total += prix
          print(total)`,
    attendu: "60",
    indices: ["print est décalé : il s'exécute à chaque tour de boucle.", "Enlève le décalage devant print(total) pour l'exécuter après la boucle."],
    solution: py`
      total = 0
      for prix in [10, 20, 30]:
          total += prix
      print(total)`
  },
  {
    id: "d-accumuler-2", lecon: "accumuler", genre: "bug", type: "code",
    consigne: "Corrige le bug : ce code doit afficher 15, la somme de 1 à 5.",
    depart: py`
      for n in range(1, 6):
          total = 0
          total += n
      print(total)`,
    attendu: "15",
    indices: ["total est remis à 0 à chaque tour.", "Place total = 0 avant la boucle, sans décalage."],
    solution: py`
      total = 0
      for n in range(1, 6):
          total += n
      print(total)`
  },
  {
    id: "d-while-1", lecon: "while", genre: "bug", type: "code",
    consigne: "Corrige le bug : ce code doit afficher 1, 2 et 3, puis s'arrêter.",
    depart: py`
      n = 1
      while n <= 3:
          print(n)`,
    attendu: "1\n2\n3",
    exige: ["while"],
    indices: ["n ne change jamais : la condition reste toujours vraie.", "Dans la boucle, après print, ajoute n = n + 1."],
    solution: py`
      n = 1
      while n <= 3:
          print(n)
          n = n + 1`
  },
  {
    id: "d-break-1", lecon: "break", genre: "predire", type: "qcm",
    question: "Que va afficher ce code ?",
    code: py`
      for lettre in "python":
          if lettre == "h":
              break
          print(lettre)`,
    choix: ["p, y, t", "p, y, t, h", "p, y, t, o, n"],
    bonne: 0,
    explication: "La boucle parcourt les lettres et s'arrête dès qu'elle rencontre h, sans l'afficher."
  },

  /* ---- Listes et dictionnaires ---- */
  {
    id: "d-listes-1", lecon: "listes", genre: "bug", type: "code",
    consigne: "Corrige le bug : ce code doit afficher le dernier élément, mangue.",
    depart: py`
      fruits = ["pomme", "kiwi", "mangue"]
      print(fruits[3])`,
    attendu: "mangue",
    indices: ["La liste a 3 éléments, aux positions 0, 1 et 2.", "Écris fruits[2], ou fruits[-1]."],
    solution: py`
      fruits = ["pomme", "kiwi", "mangue"]
      print(fruits[2])`
  },
  {
    id: "d-listes-2", lecon: "listes-outils", genre: "predire", type: "qcm",
    question: "Que va afficher ce code ?",
    code: py`
      notes = [8, 14, 11]
      print(len(notes), max(notes))`,
    choix: ["3 14", "33 14", "3 8"],
    bonne: 0,
    explication: "len compte les éléments (3) et max donne le plus grand (14)."
  },
  {
    id: "d-dico-1", lecon: "dictionnaires", genre: "bug", type: "code",
    consigne: "Corrige le bug : ce code doit afficher 12.",
    depart: py`
      ages = {"Lina": 14, "Tom": 12}
      print(ages[Tom])`,
    attendu: "12",
    indices: ["La clé est un texte.", "Mets la clé entre guillemets : ages[\"Tom\"]."],
    solution: py`
      ages = {"Lina": 14, "Tom": 12}
      print(ages["Tom"])`
  },
  {
    id: "d-dico-2", lecon: "dico-boucle", genre: "predire", type: "qcm",
    question: "Que va afficher ce code ?",
    code: py`
      stock = {"a": 2, "b": 5}
      total = 0
      for cle, n in stock.items():
          total += n
      print(total)`,
    choix: ["2", "7", "ab"],
    bonne: 1,
    explication: "La boucle additionne les valeurs : 2 + 5 = 7."
  },
  {
    id: "d-comprehension-1", lecon: "comprehensions", genre: "predire", type: "qcm",
    question: "Que va afficher ce code ?",
    code: py`print([n * 10 for n in range(3)])`,
    choix: ["[10, 20, 30]", "[0, 10, 20]", "[0, 1, 2]"],
    bonne: 1,
    explication: "range(3) donne 0, 1 et 2. Chacun est multiplié par 10."
  },

  /* ---- Fonctions ---- */
  {
    id: "d-def-1", lecon: "def", genre: "bug", type: "code",
    consigne: "Corrige le bug : ce code doit afficher Salut !",
    depart: py`
      def saluer():
          print("Salut !")

      saluer`,
    attendu: "Salut !",
    indices: ["La fonction n'est jamais vraiment appelée.", "Pour appeler une fonction, il faut des parenthèses : saluer()."],
    solution: py`
      def saluer():
          print("Salut !")

      saluer()`
  },
  {
    id: "d-return-1", lecon: "return", genre: "bug", type: "code",
    consigne: "Corrige le bug : la fonction aire(l, h) doit renvoyer l * h.",
    depart: py`
      def aire(l, h):
          print(l * h)`,
    exige: ["return"],
    tests: py`
      for l, h, attendu in [(2, 3, 6), (5, 5, 25), (0, 4, 0)]:
          r = aire(l, h)
          assert r == attendu, f"aire({l}, {h}) renvoie {r!r}, on attendait {attendu}."`,
    indices: ["La fonction affiche le résultat mais ne le renvoie pas.", "Remplace print(l * h) par return l * h."],
    solution: py`
      def aire(l, h):
          return l * h`
  },
  {
    id: "d-return-2", lecon: "return", genre: "predire", type: "qcm",
    question: "Que va afficher ce code ?",
    code: py`
      def f(x):
          return x + 1
          print("Coucou")

      print(f(1))`,
    choix: ["Coucou puis 2", "2", "Coucou"],
    bonne: 1,
    explication: "return termine la fonction tout de suite : la ligne print(\"Coucou\") n'est jamais exécutée."
  },
  {
    id: "d-fonctions-listes-1", lecon: "fonctions-listes", genre: "bug", type: "code",
    consigne: "Corrige le bug : compter_positifs(liste) doit renvoyer le nombre de valeurs strictement positives.",
    depart: py`
      def compter_positifs(liste):
          compteur = 0
          for n in liste:
              if n > 0:
                  compteur += 1
              return compteur`,
    tests: py`
      for l, attendu in [([1, -2, 3], 2), ([-1, -5], 0), ([4, 4, 4], 3)]:
          r = compter_positifs(l)
          assert r == attendu, f"compter_positifs({l}) renvoie {r!r}, on attendait {attendu}."`,
    indices: ["return est décalé dans la boucle : la fonction s'arrête dès le premier tour.", "Place return compteur au niveau du for, après la boucle."],
    solution: py`
      def compter_positifs(liste):
          compteur = 0
          for n in liste:
              if n > 0:
                  compteur += 1
          return compteur`
  },

  /* ---- Fichiers et erreurs ---- */
  {
    id: "d-erreurs-1", lecon: "lire-erreurs", genre: "predire", type: "qcm",
    question: "Quelle erreur ce code va-t-il provoquer ?",
    code: py`
      notes = [12, 15]
      print(notes[2])`,
    choix: ["KeyError", "IndexError", "NameError"],
    bonne: 1,
    explication: "La position 2 n'existe pas dans une liste de 2 éléments : c'est une IndexError."
  },
  {
    id: "d-try-1", lecon: "try-except", genre: "bug", type: "code",
    consigne: "Corrige le bug : moitie(texte) doit renvoyer la moitié du nombre écrit, ou None si ce n'est pas un nombre.",
    depart: py`
      def moitie(texte):
          try:
              return int(texte) / 2
          except ZeroDivisionError:
              return None`,
    tests: py`
      for t, attendu in [("10", 5), ("abc", None), ("7", 3.5)]:
          r = moitie(t)
          assert r == attendu, f"moitie({t!r}) renvoie {r!r}, on attendait {attendu!r}."`,
    indices: ["int(\"abc\") ne provoque pas une ZeroDivisionError. Laquelle, alors ?", "Rattrape plutôt l'erreur ValueError : except ValueError:"],
    solution: py`
      def moitie(texte):
          try:
              return int(texte) / 2
          except ValueError:
              return None`
  },
  {
    id: "d-fichier-1", lecon: "lire-fichier", genre: "bug", type: "code",
    consigne: "Corrige le bug : ce code doit afficher les deux lignes du fichier, sans ligne vide entre elles.",
    depart: py`
      with open("liste.txt", "w") as f:
          f.write("chat\nchien\n")

      with open("liste.txt") as f:
          for ligne in f:
              print(ligne)`,
    attendu: "chat\nchien",
    exige: ["strip"],
    indices: ["Chaque ligne lue se termine déjà par un retour à la ligne, et print en ajoute un autre.", "Affiche ligne.strip() au lieu de ligne."],
    solution: py`
      with open("liste.txt", "w") as f:
          f.write("chat\nchien\n")

      with open("liste.txt") as f:
          for ligne in f:
              print(ligne.strip())`
  }
];
