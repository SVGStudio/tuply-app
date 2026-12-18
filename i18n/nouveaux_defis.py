"""
Nouveaux défis (décembre 2026) : au moins 2 défis par leçon, 3 dans les modules 1 à 3.
Ajoutés à la fin du tableau defis de chaque module (les numéros des défis existants ne bougent pas,
donc les traductions déjà faites restent valables).
Usage : python3 i18n/nouveaux_defis.py   (n'ajoute que les défis absents, on peut le relancer)
"""
import json, re, os

ICI = os.path.dirname(os.path.abspath(__file__))
WWW = os.path.join(ICI, "..", "www", "content")

def code(id, lecon, consigne, depart, attendu, indices, solution):
    return dict(id=id, lecon=lecon, genre="bug", type="code", consigne=consigne, depart=depart,
                attendu=attendu, indices=indices, solution=solution)

def qcm(id, lecon, question, code_, choix, bonne, explication):
    return dict(id=id, lecon=lecon, genre="predire", type="qcm", question=question, code=code_,
                choix=choix, bonne=bonne, explication=explication)

Q = "Que va afficher ce code ?"

DEFIS = {
"m1-premiers-pas": [
    code("d-print-3", "print", "Corrige le bug : ce code doit afficher Salut !",
         'print "Salut !"', "Salut !",
         ["Exécute le code : Python réclame quelque chose autour du texte.", "Ce que print affiche va entre parenthèses : print(\"Salut !\")."],
         'print("Salut !")'),
    qcm("d-erreurs-2", "erreurs-base", "Quel type d'erreur provoque ce code ?",
        'print("Bonjour"', ["NameError", "SyntaxError", "Aucune erreur"], 1,
        "Il manque la parenthèse fermante : la phrase est mal construite, c'est une SyntaxError."),
    code("d-erreurs-3", "erreurs-base", "Corrige le bug : ce code doit afficher Au revoir.",
         'prnt("Au revoir")', "Au revoir",
         ["Exécute le code : Python ne connaît pas ce nom (NameError).", "Il manque une lettre : print."],
         'print("Au revoir")'),
    qcm("d-calculs-3", "calculs", Q, "print(10 / 4)", ["2", "2.5", "2.4"], 1,
        "La division / donne toujours un nombre décimal : 10 / 4 = 2.5."),
    code("d-division-3", "division-entiere",
         "Corrige le bug : on partage 23 bonbons entre 4 enfants. Affiche combien chacun en reçoit, c'est-à-dire 5.",
         "print(23 / 4)", "5",
         ["/ donne 5.75 : on veut seulement la partie entière.", "Utilise la division entière // ."],
         "print(23 // 4)"),
    qcm("d-variables-3", "variables", Q, 'a = 3\nb = a + 2\nprint(b * 2)', ["10", "8", "7"], 0,
        "b vaut 3 + 2 = 5, puis on affiche 5 × 2 = 10."),
    code("d-afficher-2", "afficher-plusieurs", "Corrige le bug : ce code doit afficher Score : 12",
         'score = 12\nprint("Score :" score)', "Score : 12",
         ["Pour afficher plusieurs valeurs, print a besoin d'un séparateur entre elles.", "Ajoute une virgule entre \"Score :\" et score."],
         'score = 12\nprint("Score :", score)'),
    qcm("d-afficher-3", "afficher-plusieurs", Q, 'print(1, "+", 1, "=", 1 + 1)',
        ["1 + 1 = 2", "1+1=2", "1 + 1 = 1 + 1"], 0,
        "print met un espace entre chaque valeur, et 1 + 1 sans guillemets est calculé : 2."),
    qcm("d-modifier-2", "modifier-variable", Q, "vies = 3\nvies -= 1\nvies += 5\nprint(vies)",
        ["9", "7", "2"], 1, "3 − 1 = 2, puis 2 + 5 = 7."),
    code("d-modifier-3", "modifier-variable", "Corrige le bug : on ajoute 20 points, il faut afficher 40.",
         "points = 20\npoints =+ 20\nprint(points)", "40",
         ["=+ n'est pas +=. Ici, Python comprend points = +20.", "Écris points += 20."],
         "points = 20\npoints += 20\nprint(points)"),
],
"m2-textes": [
    qcm("d-textes-3", "textes", Q, 'print("ha" * 2 + "!")', ["ha2!", "haha!", "ha ha !"], 1,
        "\"ha\" * 2 répète le texte : \"haha\", puis + colle le point d'exclamation."),
    code("d-fstrings-2", "fstrings", "Corrige le bug : ce code doit afficher Lina a 14 ans.",
         'nom = "Lina"\nage = 14\nprint("{nom} a {age} ans")', "Lina a 14 ans",
         ["Les accolades ne sont remplacées que dans une f-string.", "Ajoute un f juste avant les guillemets."],
         'nom = "Lina"\nage = 14\nprint(f"{nom} a {age} ans")'),
    qcm("d-fstrings-3", "fstrings", Q, 'prix = 4\nprint(f"Total : {prix * 3} €")',
        ["Total : {prix * 3} €", "Total : 12 €", "Total : 4 * 3 €"], 1,
        "Dans une f-string, ce qui est entre accolades est calculé : 4 × 3 = 12."),
    qcm("d-types-3", "types", Q, 'print(float("2") * 3)', ["6", "6.0", "222"], 1,
        "float(\"2\") donne le nombre décimal 2.0, et 2.0 × 3 = 6.0."),
    code("d-methodes-2", "methodes-texte", "Corrige le bug : ce code doit afficher BONJOUR en majuscules.",
         'mot = "bonjour"\nprint(mot.upper)', "BONJOUR",
         ["Une méthode s'appelle avec des parenthèses, même vides.", "Écris mot.upper()."],
         'mot = "bonjour"\nprint(mot.upper())'),
    qcm("d-methodes-3", "methodes-texte", Q, 'print("le chat".replace("chat", "chien"))',
        ["le chat", "le chien", "chien"], 1,
        "replace remplace le premier texte par le second : « chat » devient « chien »."),
    qcm("d-indices-3", "indices-texte", Q, 'mot = "bonjour"\nprint(mot[1:4])', ["onj", "bonj", "onjo"], 0,
        "On prend les indices 1, 2 et 3 (le 4 est exclu) : o, n, j."),
],
"m3-decisions": [
    qcm("d-comparaisons-2", "comparaisons", Q, "print(7 != 7)", ["True", "False", "7"], 1,
        "!= veut dire « différent de ». 7 n'est pas différent de 7, donc False."),
    qcm("d-comparaisons-3", "comparaisons", Q, "age = 15\nprint(age >= 15)", ["True", "False", "15"], 0,
        ">= veut dire « supérieur ou égal ». 15 est égal à 15, donc True."),
    code("d-if-3", "if-else", "Corrige le bug : avec 25 degrés, ce code doit afficher Il fait chaud.",
         'temp = 25\nif temp > 20\n    print("Il fait chaud")', "Il fait chaud",
         ["Exécute le code : la ligne du if est incomplète.", "Une ligne if se termine par deux-points : if temp > 20:"],
         'temp = 25\nif temp > 20:\n    print("Il fait chaud")'),
    code("d-elif-2", "elif", "Corrige le bug : avec une note de 15, ce code doit afficher Bien.",
         'note = 15\nif note >= 10:\n    print("Passable")\nelif note >= 14:\n    print("Bien")', "Bien",
         ["Python s'arrête à la première condition vraie. 15 >= 10 est déjà vrai.", "Teste d'abord note >= 14, puis note >= 10 dans le elif."],
         'note = 15\nif note >= 14:\n    print("Bien")\nelif note >= 10:\n    print("Passable")'),
    qcm("d-elif-3", "elif", Q, 'x = 7\nif x > 10:\n    print("A")\nelif x > 5:\n    print("B")\nelif x > 0:\n    print("C")',
        ["C", "B puis C", "B"], 2,
        "x > 5 est la première condition vraie : on affiche B, et les elif suivants sont ignorés."),
    qcm("d-logique-3", "logique", Q, "print(True and not False)", ["False", "True", "Erreur"], 1,
        "not False vaut True, et True and True vaut True."),
    code("d-in-2", "in-texte", "Corrige le bug : le programme doit afficher Il y a un a.",
         'mot = "chat"\nif mot in "a":\n    print("Il y a un a")', "Il y a un a",
         ["On cherche le petit texte dans le grand : l'ordre compte.", "Écris if \"a\" in mot:"],
         'mot = "chat"\nif "a" in mot:\n    print("Il y a un a")'),
    qcm("d-in-3", "in-texte", Q, 'print("thon" in "Python" and "y" in "Python")', ["False", "True", "Erreur"], 1,
        "« thon » et « y » sont tous les deux dans « Python » : True and True donne True."),
],
"m4-boucles": [
    qcm("d-range-avance-2", "range-avance", "Combien de nombres ce code affiche-t-il ?",
        "for i in range(0, 20, 5):\n    print(i)", ["4", "5", "20"], 0,
        "range(0, 20, 5) donne 0, 5, 10 et 15 : le 20 est exclu, donc 4 nombres."),
    code("d-boucles-for-2", "boucles-for", "Corrige le bug : on veut afficher Tour 1, Tour 2 et Tour 3, chacun sur sa ligne.",
         'for i in range(1, 4):\nprint("Tour", i)', "Tour 1\nTour 2\nTour 3",
         ["Exécute le code : Python attend un bloc décalé après le for.", "Décale la ligne du print de 4 espaces."],
         'for i in range(1, 4):\n    print("Tour", i)'),
    code("d-for-texte-2", "for-texte", "Corrige le bug : on veut afficher chaque lettre de chat, une par ligne.",
         'for lettre in "chat":\n    print("lettre")', "c\nh\na\nt",
         ["Avec des guillemets, on affiche le mot « lettre », pas la variable.", "Écris print(lettre), sans guillemets."],
         'for lettre in "chat":\n    print(lettre)'),
    code("d-while-2", "while", "Corrige le bug : ce compte à rebours doit afficher 3, 2, 1, puis Partez !",
         'n = 3\nwhile n >= 0:\n    print(n)\n    n -= 1\nprint("Partez !")', "3\n2\n1\nPartez !",
         ["Exécute le code : il affiche un 0 en trop.", "La boucle doit continuer tant que n > 0."],
         'n = 3\nwhile n > 0:\n    print(n)\n    n -= 1\nprint("Partez !")'),
    qcm("d-break-2", "break", Q, "n = 0\nwhile True:\n    n += 2\n    if n > 5:\n        break\nprint(n)",
        ["5", "6", "4"], 1,
        "n vaut 2, puis 4, puis 6. 6 > 5 : break arrête la boucle, et on affiche 6."),
],
"m5-listes": [
    qcm("d-listes-2", "listes", Q, 'fruits = ["pomme", "kiwi", "poire"]\nprint(fruits[-1])',
        ["pomme", "poire", "kiwi"], 1, "L'indice -1 désigne le dernier élément de la liste."),
    code("d-listes-modifier-2", "listes-modifier", "Corrige le bug : on ajoute 4 à la fin de la liste, il faut afficher [1, 2, 3, 4].",
         "nombres = [1, 2, 3]\nnombres = nombres.append(4)\nprint(nombres)", "[1, 2, 3, 4]",
         ["append modifie la liste directement et ne renvoie rien (None).", "Écris simplement nombres.append(4), sans nombres = devant."],
         "nombres = [1, 2, 3]\nnombres.append(4)\nprint(nombres)"),
    code("d-listes-boucle-2", "listes-boucle", "Corrige le bug : on veut afficher chaque prénom, un par ligne.",
         'prenoms = ["Ana", "Léo", "Max"]\nfor p in prenoms:\n    print(prenoms)', "Ana\nLéo\nMax",
         ["À chaque tour, l'élément du moment est dans p.", "Affiche p, pas la liste entière."],
         'prenoms = ["Ana", "Léo", "Max"]\nfor p in prenoms:\n    print(p)'),
    qcm("d-listes-outils-2", "listes-outils", Q, "notes = [12, 8, 15]\nprint(max(notes) - min(notes))",
        ["3", "7", "15"], 1, "La plus grande note est 15, la plus petite 8 : 15 − 8 = 7."),
    qcm("d-listes-tranches-2", "listes-tranches", Q, "l = [10, 20, 30, 40, 50]\nprint(l[1:3])",
        ["[20, 30]", "[10, 20, 30]", "[20, 30, 40]"], 0,
        "On garde les indices 1 et 2 (le 3 est exclu) : 20 et 30."),
    code("d-split-2", "split-join", "Corrige le bug : on veut la liste des mots : ['le', 'chat', 'dort']",
         'phrase = "le chat dort"\nmots = phrase.split(",")\nprint(mots)', "['le', 'chat', 'dort']",
         ["Il n'y a aucune virgule dans la phrase : on coupe au mauvais endroit.", "Sans rien entre les parenthèses, split coupe aux espaces : phrase.split()."],
         'phrase = "le chat dort"\nmots = phrase.split()\nprint(mots)'),
    qcm("d-comprehensions-2", "comprehensions", Q, "print([x * 2 for x in [1, 2, 3]])",
        ["[1, 2, 3, 1, 2, 3]", "[2, 4, 6]", "[1, 4, 9]"], 1,
        "On construit une nouvelle liste avec chaque élément multiplié par 2."),
],
"m6-dictionnaires": [
    code("d-dico-outils-2", "dico-outils", "Corrige le bug : s'il n'y a pas de poires dans le stock, on veut afficher 0 au lieu d'une erreur.",
         'stock = {"pommes": 4}\nprint(stock["poires"])', "0",
         ["Avec les crochets, une clé absente provoque une KeyError.", "get permet de donner une valeur par défaut : stock.get(\"poires\", 0)."],
         'stock = {"pommes": 4}\nprint(stock.get("poires", 0))'),
    qcm("d-dico-boucle-2", "dico-boucle", Q,
        'ages = {"Ana": 12, "Léo": 14}\ntotal = 0\nfor nom in ages:\n    total += ages[nom]\nprint(total)',
        ["26", "2", "AnaLéo"], 0,
        "La boucle parcourt les clés. ages[nom] donne chaque âge : 12 + 14 = 26."),
    code("d-tuples-2", "tuples", "Corrige le bug : on veut afficher 3, la première valeur du point.",
         "point = (3, 7)\nprint(point[1])", "3",
         ["Comme pour les listes, on compte à partir de 0.", "La première valeur est point[0]."],
         "point = (3, 7)\nprint(point[0])"),
],
"m7-fonctions": [
    qcm("d-def-2", "def", "Combien de fois Coucou est-il affiché ?",
        'def saluer():\n    print("Coucou")\n\nsaluer()\nsaluer()', ["1", "2", "3"], 1,
        "La définition n'affiche rien. Chaque appel saluer() affiche Coucou : 2 appels, 2 fois."),
    code("d-parametres-2", "parametres", "Corrige le bug : ce code doit afficher Bonjour Ana.",
         'def saluer(nom):\n    print("Bonjour", nom)\n\nsaluer()', "Bonjour Ana",
         ["Exécute le code : la fonction attend une valeur pour nom.", "Appelle saluer(\"Ana\")."],
         'def saluer(nom):\n    print("Bonjour", nom)\n\nsaluer("Ana")'),
    code("d-defaut-2", "parametres-defaut", "Corrige le bug : sans deuxième valeur, puissance doit mettre au carré. puissance(5) doit donner 25.",
         "def puissance(x, n):\n    return x ** n\n\nprint(puissance(5))", "25",
         ["Exécute le code : il manque une valeur pour n.", "Donne une valeur par défaut à n : def puissance(x, n=2):"],
         "def puissance(x, n=2):\n    return x ** n\n\nprint(puissance(5))"),
    qcm("d-ensemble-1", "fonctions-ensemble", Q,
        "def double(x):\n    return x * 2\n\ndef quadruple(x):\n    return double(double(x))\n\nprint(quadruple(3))",
        ["6", "12", "9"], 1, "double(3) donne 6, puis double(6) donne 12."),
    code("d-ensemble-2", "fonctions-ensemble", "Corrige le bug : aire_carre doit utiliser carre et renvoyer 16 pour un côté de 4.",
         "def carre(x):\n    return x * x\n\ndef aire_carre(cote):\n    carre(cote)\n\nprint(aire_carre(4))", "16",
         ["Exécute le code : il affiche None, aire_carre ne renvoie rien.", "Écris return carre(cote)."],
         "def carre(x):\n    return x * x\n\ndef aire_carre(cote):\n    return carre(cote)\n\nprint(aire_carre(4))"),
    qcm("d-fonctions-listes-2", "fonctions-listes", Q,
        "def positifs(l):\n    return [x for x in l if x > 0]\n\nprint(positifs([3, -1, 0, 5]))",
        ["[3, 0, 5]", "[3, 5]", "[-1]"], 1,
        "On garde les nombres strictement plus grands que 0 : 0 n'en fait pas partie."),
],
"m8-erreurs-fichiers": [
    qcm("d-lire-erreurs-2", "lire-erreurs", "Quelle erreur provoque ce code ?",
        "nombres = [1, 2, 3]\nprint(nombres[3])", ["IndexError", "NameError", "TypeError"], 0,
        "La liste a 3 éléments, aux indices 0, 1 et 2 : l'indice 3 n'existe pas."),
    qcm("d-ecrire-1", "ecrire-fichier", "Après ce code, combien de lignes contient le fichier courses.txt ?",
        'with open("courses.txt", "w") as f:\n    f.write("pain\\n")\n    f.write("lait\\n")\n    f.write("oeufs\\n")',
        ["1", "3", "0"], 1, "Chaque write se termine par \\n, le retour à la ligne : 3 lignes."),
    qcm("d-ecrire-2", "ecrire-fichier", "Que contient le fichier note.txt à la fin ?",
        'with open("note.txt", "w") as f:\n    f.write("A")\n\nwith open("note.txt", "w") as f:\n    f.write("B")',
        ["AB", "B", "A"], 1, "Le mode \"w\" efface le fichier à chaque ouverture : il ne reste que B."),
    qcm("d-fichier-2", "lire-fichier", Q,
        'with open("nombres.txt", "w") as f:\n    f.write("5\\n8\\n")\n\nn = 0\nwith open("nombres.txt", "r") as f:\n    for ligne in f:\n        n += int(ligne)\nprint(n)',
        ["58", "13", "2"], 1, "On lit les lignes 5 et 8, on les convertit en nombres et on les additionne : 13."),
],
"m9-projet": [
    qcm("d-moyenne-1", "projet-moyenne", Q, "notes = [12, 15, 9]\nprint(sum(notes) / len(notes))",
        ["12", "12.0", "36"], 1, "36 / 3 = 12.0 : la division / donne toujours un nombre décimal."),
    code("d-moyenne-2", "projet-moyenne", "Corrige le bug : moyenne doit renvoyer 14.0 pour les notes [12, 16].",
         "def moyenne(notes):\n    return sum(notes) / 3\n\nprint(moyenne([12, 16]))", "14.0",
         ["Il n'y a pas toujours 3 notes.", "Divise par le nombre de notes : len(notes)."],
         "def moyenne(notes):\n    return sum(notes) / len(notes)\n\nprint(moyenne([12, 16]))"),
    qcm("d-mention-1", "projet-mention", Q,
        'def mention(moy):\n    if moy >= 16:\n        return "Très bien"\n    elif moy >= 12:\n        return "Bien"\n    return "Passable"\n\nprint(mention(12))',
        ["Très bien", "Bien", "Passable"], 1, "12 >= 16 est faux, 12 >= 12 est vrai : la fonction renvoie Bien."),
    code("d-mention-2", "projet-mention", "Corrige le bug : mention(18) doit renvoyer Très bien.",
         'def mention(moy):\n    if moy >= 12:\n        return "Bien"\n    elif moy >= 16:\n        return "Très bien"\n    return "Passable"\n\nprint(mention(18))',
         "Très bien",
         ["18 >= 12 est vrai : la fonction s'arrête au premier return.", "Teste d'abord moy >= 16, puis moy >= 12."],
         'def mention(moy):\n    if moy >= 16:\n        return "Très bien"\n    elif moy >= 12:\n        return "Bien"\n    return "Passable"\n\nprint(mention(18))'),
    qcm("d-bulletin-1", "projet-bulletin", Q,
        'carnet = {"Lina": [14, 16], "Tom": [8, 10], "Sam": [11, 13]}\nn = 0\nfor nom, notes in carnet.items():\n    if min(notes) >= 10:\n        n += 1\nprint(n)',
        ["1", "2", "3"], 1, "Lina (plus petite note 14) et Sam (11) n'ont aucune note sous 10. Tom a un 8."),
    code("d-bulletin-2", "projet-bulletin", "Corrige le bug : on veut afficher le nom de l'élève qui a la meilleure note, Sam.",
         'carnet = {"Sam": 18, "Lina": 15, "Tom": 9}\nmeilleur = ""\nrecord = 0\nfor nom, note in carnet.items():\n    if note > record:\n        meilleur = nom\nprint(meilleur)',
         "Sam",
         ["record reste à 0 : chaque note le bat.", "Quand on trouve une meilleure note, mets aussi record = note."],
         'carnet = {"Sam": 18, "Lina": 15, "Tom": 9}\nmeilleur = ""\nrecord = 0\nfor nom, note in carnet.items():\n    if note > record:\n        meilleur = nom\n        record = note\nprint(meilleur)'),
    qcm("d-projet-2", "projet-sauvegarde", Q,
        'ligne = "Tom;9;11\\n"\nmorceaux = ligne.strip().split(";")\nprint(morceaux[0], len(morceaux))',
        ["Tom 3", "Tom 2", "Tom;9;11 1"], 0,
        "strip enlève le retour à la ligne, split coupe aux points-virgules : [\"Tom\", \"9\", \"11\"]."),
],
}

ORDRE = ["id", "lecon", "genre", "type", "consigne", "question", "depart", "code", "attendu", "choix", "bonne", "indices", "explication", "solution"]

def js(d):
    parts = []
    for k in ORDRE:
        if k in d:
            parts.append(f"      {k}: {json.dumps(d[k], ensure_ascii=False)}")
    return "    {\n" + ",\n".join(parts) + "\n    }"

if __name__ == "__main__":
    total = 0
    for f, liste in DEFIS.items():
        p = os.path.join(WWW, f + ".js")
        s = open(p, encoding="utf-8").read()
        a = s.index("  defis: [")
        fin = s.index("\n  ]", a)
        nouveaux = [d for d in liste if f'"{d["id"]}"' not in s and f'id: "{d["id"]}"' not in s]
        if not nouveaux:
            continue
        s = s[:fin] + ",\n" + ",\n".join(js(d) for d in nouveaux) + s[fin:]
        open(p, "w", encoding="utf-8").write(s)
        total += len(nouveaux)
    print(total, "défis ajoutés")
