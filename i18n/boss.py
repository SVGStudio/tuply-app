"""
Boss de fin d'île (carte d'aventure) : un défi plus dur par module, dans les 4 langues.
Génère www/content/boss.js et vérifie chaque solution avec Python.
Usage : python3 i18n/boss.py
"""
import json, os, subprocess, sys

ICI = os.path.dirname(os.path.abspath(__file__))

def b(nom, consigne, depart, solution, attendu, indices):
    return dict(nom=nom, consigne=consigne, depart=depart, solution=solution, attendu=attendu, indices=indices)

BOSS = {
"fr": [
  b("La tirelire", "Tu as 125 €. Tu dépenses 37 €, puis tu reçois 3 fois 15 €. Affiche Il reste 133 € (avec print et des virgules), puis le nombre de billets de 20 € que tu peux retirer, puis ce qui reste en pièces.",
    "argent = 125\n", 'argent = 125\nargent -= 37\nargent += 3 * 15\nprint("Il reste", argent, "€")\nprint(argent // 20)\nprint(argent % 20)',
    "Il reste 133 €\n6\n13", ["Utilise -= puis += pour modifier argent.", "// donne le nombre de billets, % ce qui reste."]),
  b("Le badge", "Avec prenom = \"léa\" et annee = \"2012\" (un texte !), affiche Badge : LÉA (14 ans en 2026), puis l'initiale en majuscule sur une deuxième ligne.",
    'prenom = "léa"\nannee = "2012"\n', 'prenom = "léa"\nannee = "2012"\nprint(f"Badge : {prenom.upper()} ({2026 - int(annee)} ans en 2026)")\nprint(prenom[0].upper())',
    "Badge : LÉA (14 ans en 2026)\nL", ["annee est un texte : convertis-le avec int avant de calculer.", "upper() met en majuscules, prenom[0] donne la première lettre."]),
  b("Le videur", "Avec age = 16, accompagne = True et pseudo = \"Zorro\" : affiche Entrée libre si age >= 18, Entrée avec un adulte si age >= 12 et accompagne, sinon Refusé. Ensuite, affiche Pseudo validé si le pseudo contient un o.",
    'age = 16\naccompagne = True\npseudo = "Zorro"\n', 'age = 16\naccompagne = True\npseudo = "Zorro"\nif age >= 18:\n    print("Entrée libre")\nelif age >= 12 and accompagne:\n    print("Entrée avec un adulte")\nelse:\n    print("Refusé")\nif "o" in pseudo:\n    print("Pseudo validé")',
    "Entrée avec un adulte\nPseudo validé", ["if, puis elif avec and, puis else.", "\"o\" in pseudo vaut True si le pseudo contient un o."]),
  b("FizzBuzz", "Pour chaque nombre de 1 à 15 : affiche FizzBuzz s'il est divisible par 3 et par 5, Fizz s'il est divisible par 3, Buzz s'il est divisible par 5, sinon le nombre lui-même.",
    "for n in range(1, 16):\n    print(n)", 'for n in range(1, 16):\n    if n % 3 == 0 and n % 5 == 0:\n        print("FizzBuzz")\n    elif n % 3 == 0:\n        print("Fizz")\n    elif n % 5 == 0:\n        print("Buzz")\n    else:\n        print(n)',
    "1\n2\nFizz\n4\nBuzz\nFizz\n7\n8\nFizz\nBuzz\n11\nFizz\n13\n14\nFizzBuzz", ["n % 3 == 0 veut dire « divisible par 3 ».", "Teste d'abord le cas « par 3 et par 5 », sinon il ne sera jamais atteint."]),
  b("Le classement", "Avec scores = [12, 45, 7, 30, 45, 18] : affiche les 3 meilleurs scores dans une liste triée du plus petit au plus grand, puis combien de scores sont au-dessus de la moyenne.",
    "scores = [12, 45, 7, 30, 45, 18]\n", "scores = [12, 45, 7, 30, 45, 18]\nprint(sorted(scores)[-3:])\nmoyenne = sum(scores) / len(scores)\nprint(len([s for s in scores if s > moyenne]))",
    "[30, 45, 45]\n3", ["sorted trie la liste, [-3:] garde les 3 derniers.", "La moyenne vaut sum(scores) / len(scores)."]),
  b("L'inventaire", "Le héros boit 2 potions, trouve 5 flèches et 1 bouclier. Mets à jour l'inventaire, affiche chaque objet sous la forme objet : quantité, puis le nombre total d'objets.",
    'inventaire = {"épée": 1, "potion": 3, "flèche": 12}\n', 'inventaire = {"épée": 1, "potion": 3, "flèche": 12}\ninventaire["potion"] -= 2\ninventaire["flèche"] += 5\ninventaire["bouclier"] = 1\nfor objet, n in inventaire.items():\n    print(objet, ":", n)\nprint(sum(inventaire.values()))',
    "épée : 1\npotion : 1\nflèche : 17\nbouclier : 1\n20", ["Une nouvelle clé s'ajoute avec inventaire[\"bouclier\"] = 1.", "items() donne les paires, values() les quantités."]),
  b("La caisse", "Écris prix_ttc(prix, tva=20) qui renvoie le prix plus la TVA (prix + prix * tva / 100), et total(panier) qui renvoie la somme des prix TTC d'une liste. Affiche total([10, 20, 5]), puis prix_ttc(100, 5.5).",
    "def prix_ttc(prix, tva=20):\n    pass\n", "def prix_ttc(prix, tva=20):\n    return prix + prix * tva / 100\n\ndef total(panier):\n    s = 0\n    for p in panier:\n        s += prix_ttc(p)\n    return s\n\nprint(total([10, 20, 5]))\nprint(prix_ttc(100, 5.5))",
    "42.0\n105.5", ["prix_ttc renvoie prix + prix * tva / 100.", "total additionne prix_ttc(p) pour chaque prix de la liste."]),
  b("Le fichier abîmé", "Le fichier mesures.txt contient une mesure par ligne, mais certaines lignes sont abîmées. Additionne les nombres valides en ignorant les autres avec try / except, puis affiche la somme et le nombre de lignes ignorées.",
    'with open("mesures.txt", "w") as f:\n    f.write("12\\nabc\\n7\\n\\n30\\n")\n', 'with open("mesures.txt", "w") as f:\n    f.write("12\\nabc\\n7\\n\\n30\\n")\n\nsomme = 0\nignorees = 0\nwith open("mesures.txt", "r") as f:\n    for ligne in f:\n        try:\n            somme += int(ligne)\n        except ValueError:\n            ignorees += 1\nprint(somme)\nprint(ignorees)',
    "49\n2", ["int(ligne) provoque une ValueError si la ligne n'est pas un nombre.", "Compte les erreurs dans le bloc except."]),
  b("Le bulletin complet", "Pour chaque élève, affiche nom : moyenne (mention), avec la moyenne arrondie à 1 chiffre. Mentions : Très bien dès 16, Bien dès 12, Passable dès 10, sinon Insuffisant.",
    'carnet = {"Lina": [14, 16, 12], "Tom": [9, 11, 8], "Sam": [17, 18, 15]}\n', 'carnet = {"Lina": [14, 16, 12], "Tom": [9, 11, 8], "Sam": [17, 18, 15]}\n\ndef mention(moy):\n    if moy >= 16:\n        return "Très bien"\n    elif moy >= 12:\n        return "Bien"\n    elif moy >= 10:\n        return "Passable"\n    return "Insuffisant"\n\nfor nom, notes in carnet.items():\n    moy = round(sum(notes) / len(notes), 1)\n    print(f"{nom} : {moy} ({mention(moy)})")',
    "Lina : 14.0 (Bien)\nTom : 9.3 (Insuffisant)\nSam : 16.7 (Très bien)", ["round(x, 1) arrondit à 1 chiffre après la virgule.", "Écris une fonction mention(moy), puis une f-string."]),
],
"en": [
  b("The piggy bank", "You have 125 €. You spend 37 €, then you get 3 times 15 €. Display Left: 133 € (with print and commas), then how many 20 € notes you can take out, then what's left in coins.",
    "money = 125\n", 'money = 125\nmoney -= 37\nmoney += 3 * 15\nprint("Left:", money, "€")\nprint(money // 20)\nprint(money % 20)',
    "Left: 133 €\n6\n13", ["Use -= then += to change money.", "// gives the number of notes, % what's left."]),
  b("The badge", "With name = \"léa\" and year = \"2012\" (a text!), display Badge: LÉA (14 years old in 2026), then the initial in capitals on a second line.",
    'name = "léa"\nyear = "2012"\n', 'name = "léa"\nyear = "2012"\nprint(f"Badge: {name.upper()} ({2026 - int(year)} years old in 2026)")\nprint(name[0].upper())',
    "Badge: LÉA (14 years old in 2026)\nL", ["year is a text: convert it with int before calculating.", "upper() makes capitals, name[0] gives the first letter."]),
  b("The bouncer", "With age = 16, with_adult = True and nickname = \"Zorro\": display Free entry if age >= 18, Entry with an adult if age >= 12 and with_adult, otherwise Refused. Then display Nickname approved if the nickname contains an o.",
    'age = 16\nwith_adult = True\nnickname = "Zorro"\n', 'age = 16\nwith_adult = True\nnickname = "Zorro"\nif age >= 18:\n    print("Free entry")\nelif age >= 12 and with_adult:\n    print("Entry with an adult")\nelse:\n    print("Refused")\nif "o" in nickname:\n    print("Nickname approved")',
    "Entry with an adult\nNickname approved", ["if, then elif with and, then else.", "\"o\" in nickname is True if the nickname contains an o."]),
  b("FizzBuzz", "For each number from 1 to 15: display FizzBuzz if it's divisible by 3 and by 5, Fizz if it's divisible by 3, Buzz if it's divisible by 5, otherwise the number itself.",
    "for n in range(1, 16):\n    print(n)", None, None, ["n % 3 == 0 means \"divisible by 3\".", "Test the \"by 3 and by 5\" case first, otherwise it's never reached."]),
  b("The leaderboard", "With scores = [12, 45, 7, 30, 45, 18]: display the 3 best scores in a list sorted from smallest to largest, then how many scores are above the average.",
    "scores = [12, 45, 7, 30, 45, 18]\n", "scores = [12, 45, 7, 30, 45, 18]\nprint(sorted(scores)[-3:])\naverage = sum(scores) / len(scores)\nprint(len([s for s in scores if s > average]))",
    "[30, 45, 45]\n3", ["sorted sorts the list, [-3:] keeps the last 3.", "The average is sum(scores) / len(scores)."]),
  b("The inventory", "The hero drinks 2 potions, finds 5 arrows and 1 shield. Update the inventory, display each item as item : quantity, then the total number of items.",
    'inventory = {"sword": 1, "potion": 3, "arrow": 12}\n', 'inventory = {"sword": 1, "potion": 3, "arrow": 12}\ninventory["potion"] -= 2\ninventory["arrow"] += 5\ninventory["shield"] = 1\nfor item, n in inventory.items():\n    print(item, ":", n)\nprint(sum(inventory.values()))',
    "sword : 1\npotion : 1\narrow : 17\nshield : 1\n20", ["A new key is added with inventory[\"shield\"] = 1.", "items() gives the pairs, values() the quantities."]),
  b("The till", "Write with_tax(price, tax=20) that returns the price plus tax (price + price * tax / 100), and total(basket) that returns the sum of the taxed prices of a list. Display total([10, 20, 5]), then with_tax(100, 5.5).",
    "def with_tax(price, tax=20):\n    pass\n", "def with_tax(price, tax=20):\n    return price + price * tax / 100\n\ndef total(basket):\n    s = 0\n    for p in basket:\n        s += with_tax(p)\n    return s\n\nprint(total([10, 20, 5]))\nprint(with_tax(100, 5.5))",
    "42.0\n105.5", ["with_tax returns price + price * tax / 100.", "total adds up with_tax(p) for each price in the list."]),
  b("The damaged file", "The file readings.txt has one reading per line, but some lines are damaged. Add up the valid numbers, skipping the others with try / except, then display the sum and the number of skipped lines.",
    'with open("readings.txt", "w") as f:\n    f.write("12\\nabc\\n7\\n\\n30\\n")\n', 'with open("readings.txt", "w") as f:\n    f.write("12\\nabc\\n7\\n\\n30\\n")\n\ntotal = 0\nskipped = 0\nwith open("readings.txt", "r") as f:\n    for line in f:\n        try:\n            total += int(line)\n        except ValueError:\n            skipped += 1\nprint(total)\nprint(skipped)',
    "49\n2", ["int(line) causes a ValueError if the line isn't a number.", "Count the errors in the except block."]),
  b("The full report", "For each pupil, display name : average (rating), with the average rounded to 1 decimal. Ratings: Very good from 16, Good from 12, Pass from 10, otherwise Fail.",
    'gradebook = {"Lina": [14, 16, 12], "Tom": [9, 11, 8], "Sam": [17, 18, 15]}\n', 'gradebook = {"Lina": [14, 16, 12], "Tom": [9, 11, 8], "Sam": [17, 18, 15]}\n\ndef rating(avg):\n    if avg >= 16:\n        return "Very good"\n    elif avg >= 12:\n        return "Good"\n    elif avg >= 10:\n        return "Pass"\n    return "Fail"\n\nfor name, grades in gradebook.items():\n    avg = round(sum(grades) / len(grades), 1)\n    print(f"{name} : {avg} ({rating(avg)})")',
    "Lina : 14.0 (Good)\nTom : 9.3 (Fail)\nSam : 16.7 (Very good)", ["round(x, 1) rounds to 1 decimal.", "Write a function rating(avg), then an f-string."]),
],
"de": [
  b("Das Sparschwein", "Du hast 125 €. Du gibst 37 € aus und bekommst dann 3 Mal 15 €. Zeig Es bleiben 133 € an (mit print und Kommas), dann wie viele 20-€-Scheine du abheben kannst, dann was als Münzen übrig bleibt.",
    "geld = 125\n", 'geld = 125\ngeld -= 37\ngeld += 3 * 15\nprint("Es bleiben", geld, "€")\nprint(geld // 20)\nprint(geld % 20)',
    "Es bleiben 133 €\n6\n13", ["Nimm -= und dann +=, um geld zu ändern.", "// ergibt die Zahl der Scheine, % den Rest."]),
  b("Der Ausweis", "Mit vorname = \"léa\" und jahr = \"2012\" (ein Text!) zeig Ausweis: LÉA (14 Jahre alt in 2026) an, dann in einer zweiten Zeile den Anfangsbuchstaben groß.",
    'vorname = "léa"\njahr = "2012"\n', 'vorname = "léa"\njahr = "2012"\nprint(f"Ausweis: {vorname.upper()} ({2026 - int(jahr)} Jahre alt in 2026)")\nprint(vorname[0].upper())',
    "Ausweis: LÉA (14 Jahre alt in 2026)\nL", ["jahr ist ein Text: Wandle ihn mit int um, bevor du rechnest.", "upper() macht Großbuchstaben, vorname[0] ist der erste Buchstabe."]),
  b("Der Türsteher", "Mit alter = 16, begleitet = True und nutzer = \"Zorro\": Zeig Freier Eintritt an, wenn alter >= 18, Eintritt mit Erwachsenem, wenn alter >= 12 und begleitet, sonst Abgelehnt. Zeig danach Name bestätigt an, wenn der Name ein o enthält.",
    'alter = 16\nbegleitet = True\nnutzer = "Zorro"\n', 'alter = 16\nbegleitet = True\nnutzer = "Zorro"\nif alter >= 18:\n    print("Freier Eintritt")\nelif alter >= 12 and begleitet:\n    print("Eintritt mit Erwachsenem")\nelse:\n    print("Abgelehnt")\nif "o" in nutzer:\n    print("Name bestätigt")',
    "Eintritt mit Erwachsenem\nName bestätigt", ["if, dann elif mit and, dann else.", "\"o\" in nutzer ist True, wenn der Name ein o enthält."]),
  b("FizzBuzz", "Für jede Zahl von 1 bis 15: Zeig FizzBuzz an, wenn sie durch 3 und durch 5 teilbar ist, Fizz, wenn sie durch 3 teilbar ist, Buzz, wenn sie durch 5 teilbar ist, sonst die Zahl selbst.",
    "for n in range(1, 16):\n    print(n)", None, None, ["n % 3 == 0 heißt „durch 3 teilbar“.", "Prüf zuerst den Fall „durch 3 und durch 5“, sonst wird er nie erreicht."]),
  b("Die Rangliste", "Mit punkte = [12, 45, 7, 30, 45, 18]: Zeig die 3 besten Ergebnisse in einer Liste an, von klein nach groß sortiert, dann wie viele Ergebnisse über dem Durchschnitt liegen.",
    "punkte = [12, 45, 7, 30, 45, 18]\n", "punkte = [12, 45, 7, 30, 45, 18]\nprint(sorted(punkte)[-3:])\nschnitt = sum(punkte) / len(punkte)\nprint(len([p for p in punkte if p > schnitt]))",
    "[30, 45, 45]\n3", ["sorted sortiert die Liste, [-3:] behält die letzten 3.", "Der Durchschnitt ist sum(punkte) / len(punkte)."]),
  b("Das Inventar", "Der Held trinkt 2 Tränke, findet 5 Pfeile und 1 Schild. Aktualisiere das Inventar, zeig jedes Objekt als objekt : anzahl an, dann die Gesamtzahl der Objekte.",
    'inventar = {"Schwert": 1, "Trank": 3, "Pfeil": 12}\n', 'inventar = {"Schwert": 1, "Trank": 3, "Pfeil": 12}\ninventar["Trank"] -= 2\ninventar["Pfeil"] += 5\ninventar["Schild"] = 1\nfor objekt, n in inventar.items():\n    print(objekt, ":", n)\nprint(sum(inventar.values()))',
    "Schwert : 1\nTrank : 1\nPfeil : 17\nSchild : 1\n20", ["Ein neuer Schlüssel kommt mit inventar[\"Schild\"] = 1 dazu.", "items() liefert die Paare, values() die Anzahlen."]),
  b("Die Kasse", "Schreib brutto(preis, mwst=20), die den Preis plus Mehrwertsteuer zurückgibt (preis + preis * mwst / 100), und summe(korb), die die Summe der Bruttopreise einer Liste zurückgibt. Zeig summe([10, 20, 5]) an, dann brutto(100, 5.5).",
    "def brutto(preis, mwst=20):\n    pass\n", "def brutto(preis, mwst=20):\n    return preis + preis * mwst / 100\n\ndef summe(korb):\n    s = 0\n    for p in korb:\n        s += brutto(p)\n    return s\n\nprint(summe([10, 20, 5]))\nprint(brutto(100, 5.5))",
    "42.0\n105.5", ["brutto gibt preis + preis * mwst / 100 zurück.", "summe addiert brutto(p) für jeden Preis der Liste."]),
  b("Die beschädigte Datei", "Die Datei messungen.txt enthält eine Messung pro Zeile, aber manche Zeilen sind beschädigt. Addiere die gültigen Zahlen und überspring die anderen mit try / except. Zeig dann die Summe und die Zahl der übersprungenen Zeilen an.",
    'with open("messungen.txt", "w") as f:\n    f.write("12\\nabc\\n7\\n\\n30\\n")\n', 'with open("messungen.txt", "w") as f:\n    f.write("12\\nabc\\n7\\n\\n30\\n")\n\nsumme = 0\nuebersprungen = 0\nwith open("messungen.txt", "r") as f:\n    for zeile in f:\n        try:\n            summe += int(zeile)\n        except ValueError:\n            uebersprungen += 1\nprint(summe)\nprint(uebersprungen)',
    "49\n2", ["int(zeile) löst einen ValueError aus, wenn die Zeile keine Zahl ist.", "Zähl die Fehler im except-Block."]),
  b("Das komplette Zeugnis", "Zeig für jeden Schüler name : durchschnitt (bewertung) an, mit dem Durchschnitt auf 1 Stelle gerundet. Bewertungen: Sehr gut ab 16, Gut ab 12, Bestanden ab 10, sonst Nicht bestanden.",
    'notenbuch = {"Lina": [14, 16, 12], "Tom": [9, 11, 8], "Sam": [17, 18, 15]}\n', 'notenbuch = {"Lina": [14, 16, 12], "Tom": [9, 11, 8], "Sam": [17, 18, 15]}\n\ndef bewertung(schnitt):\n    if schnitt >= 16:\n        return "Sehr gut"\n    elif schnitt >= 12:\n        return "Gut"\n    elif schnitt >= 10:\n        return "Bestanden"\n    return "Nicht bestanden"\n\nfor name, noten in notenbuch.items():\n    schnitt = round(sum(noten) / len(noten), 1)\n    print(f"{name} : {schnitt} ({bewertung(schnitt)})")',
    "Lina : 14.0 (Gut)\nTom : 9.3 (Nicht bestanden)\nSam : 16.7 (Sehr gut)", ["round(x, 1) rundet auf 1 Nachkommastelle.", "Schreib eine Funktion bewertung(schnitt), dann einen f-String."]),
],
"es": [
  b("La hucha", "Tienes 125 €. Gastas 37 € y luego recibes 3 veces 15 €. Muestra Quedan 133 € (con print y comas), luego cuántos billetes de 20 € puedes sacar y luego lo que queda en monedas.",
    "dinero = 125\n", 'dinero = 125\ndinero -= 37\ndinero += 3 * 15\nprint("Quedan", dinero, "€")\nprint(dinero // 20)\nprint(dinero % 20)',
    "Quedan 133 €\n6\n13", ["Usa -= y luego += para cambiar dinero.", "// da el número de billetes, % lo que sobra."]),
  b("La credencial", "Con nombre = \"léa\" y anio = \"2012\" (¡un texto!), muestra Credencial: LÉA (14 años en 2026) y luego la inicial en mayúscula en una segunda línea.",
    'nombre = "léa"\nanio = "2012"\n', 'nombre = "léa"\nanio = "2012"\nprint(f"Credencial: {nombre.upper()} ({2026 - int(anio)} años en 2026)")\nprint(nombre[0].upper())',
    "Credencial: LÉA (14 años en 2026)\nL", ["anio es un texto: conviértelo con int antes de calcular.", "upper() pone mayúsculas, nombre[0] da la primera letra."]),
  b("El portero", "Con edad = 16, acompanado = True y alias = \"Zorro\": muestra Entrada libre si edad >= 18, Entrada con un adulto si edad >= 12 y acompanado, si no Rechazado. Después, muestra Alias válido si el alias contiene una o.",
    'edad = 16\nacompanado = True\nalias = "Zorro"\n', 'edad = 16\nacompanado = True\nalias = "Zorro"\nif edad >= 18:\n    print("Entrada libre")\nelif edad >= 12 and acompanado:\n    print("Entrada con un adulto")\nelse:\n    print("Rechazado")\nif "o" in alias:\n    print("Alias válido")',
    "Entrada con un adulto\nAlias válido", ["if, luego elif con and, luego else.", "\"o\" in alias vale True si el alias contiene una o."]),
  b("FizzBuzz", "Para cada número del 1 al 15: muestra FizzBuzz si es divisible entre 3 y entre 5, Fizz si es divisible entre 3, Buzz si es divisible entre 5 y, si no, el propio número.",
    "for n in range(1, 16):\n    print(n)", None, None, ["n % 3 == 0 significa «divisible entre 3».", "Comprueba primero el caso «entre 3 y entre 5», si no, nunca se alcanza."]),
  b("La clasificación", "Con puntos = [12, 45, 7, 30, 45, 18]: muestra las 3 mejores puntuaciones en una lista ordenada de menor a mayor y luego cuántas puntuaciones están por encima de la media.",
    "puntos = [12, 45, 7, 30, 45, 18]\n", "puntos = [12, 45, 7, 30, 45, 18]\nprint(sorted(puntos)[-3:])\nmedia = sum(puntos) / len(puntos)\nprint(len([p for p in puntos if p > media]))",
    "[30, 45, 45]\n3", ["sorted ordena la lista, [-3:] se queda con las 3 últimas.", "La media es sum(puntos) / len(puntos)."]),
  b("El inventario", "El héroe bebe 2 pociones, encuentra 5 flechas y 1 escudo. Actualiza el inventario, muestra cada objeto con la forma objeto : cantidad y luego el número total de objetos.",
    'inventario = {"espada": 1, "poción": 3, "flecha": 12}\n', 'inventario = {"espada": 1, "poción": 3, "flecha": 12}\ninventario["poción"] -= 2\ninventario["flecha"] += 5\ninventario["escudo"] = 1\nfor objeto, n in inventario.items():\n    print(objeto, ":", n)\nprint(sum(inventario.values()))',
    "espada : 1\npoción : 1\nflecha : 17\nescudo : 1\n20", ["Una clave nueva se añade con inventario[\"escudo\"] = 1.", "items() da los pares, values() las cantidades."]),
  b("La caja", "Escribe precio_con_iva(precio, iva=20), que devuelve el precio más el IVA (precio + precio * iva / 100), y total(cesta), que devuelve la suma de los precios con IVA de una lista. Muestra total([10, 20, 5]) y luego precio_con_iva(100, 5.5).",
    "def precio_con_iva(precio, iva=20):\n    pass\n", "def precio_con_iva(precio, iva=20):\n    return precio + precio * iva / 100\n\ndef total(cesta):\n    s = 0\n    for p in cesta:\n        s += precio_con_iva(p)\n    return s\n\nprint(total([10, 20, 5]))\nprint(precio_con_iva(100, 5.5))",
    "42.0\n105.5", ["precio_con_iva devuelve precio + precio * iva / 100.", "total suma precio_con_iva(p) para cada precio de la lista."]),
  b("El archivo dañado", "El archivo medidas.txt tiene una medida por línea, pero algunas líneas están dañadas. Suma los números válidos y salta los demás con try / except. Luego muestra la suma y el número de líneas saltadas.",
    'with open("medidas.txt", "w") as f:\n    f.write("12\\nabc\\n7\\n\\n30\\n")\n', 'with open("medidas.txt", "w") as f:\n    f.write("12\\nabc\\n7\\n\\n30\\n")\n\nsuma = 0\nsaltadas = 0\nwith open("medidas.txt", "r") as f:\n    for linea in f:\n        try:\n            suma += int(linea)\n        except ValueError:\n            saltadas += 1\nprint(suma)\nprint(saltadas)',
    "49\n2", ["int(linea) provoca un ValueError si la línea no es un número.", "Cuenta los errores en el bloque except."]),
  b("El boletín completo", "Para cada alumno, muestra nombre : media (calificación), con la media redondeada a 1 decimal. Calificaciones: Sobresaliente desde 16, Notable desde 12, Aprobado desde 10, si no Suspenso.",
    'cuaderno = {"Lina": [14, 16, 12], "Tom": [9, 11, 8], "Sam": [17, 18, 15]}\n', 'cuaderno = {"Lina": [14, 16, 12], "Tom": [9, 11, 8], "Sam": [17, 18, 15]}\n\ndef calificacion(med):\n    if med >= 16:\n        return "Sobresaliente"\n    elif med >= 12:\n        return "Notable"\n    elif med >= 10:\n        return "Aprobado"\n    return "Suspenso"\n\nfor nombre, notas in cuaderno.items():\n    med = round(sum(notas) / len(notas), 1)\n    print(f"{nombre} : {med} ({calificacion(med)})")',
    "Lina : 14.0 (Notable)\nTom : 9.3 (Suspenso)\nSam : 16.7 (Sobresaliente)", ["round(x, 1) redondea a 1 decimal.", "Escribe una función calificacion(med) y luego una f-string."]),
],
}
# FizzBuzz : mêmes code et sortie dans toutes les langues
for L in ["en", "de", "es"]:
    BOSS[L][3]["solution"] = BOSS["fr"][3]["solution"]
    BOSS[L][3]["attendu"] = BOSS["fr"][3]["attendu"]

def lancer(code):
    r = subprocess.run([sys.executable, "-I", "-c", code], capture_output=True, text=True, timeout=5, cwd="/tmp")
    return r.stdout.strip()

if __name__ == "__main__":
    ok = True
    for L, liste in BOSS.items():
        assert len(liste) == 9, L
        for i, x in enumerate(liste):
            sortie = lancer(x["solution"])
            if sortie != x["attendu"]:
                ok = False; print("ÉCHEC", L, i, repr(sortie), repr(x["attendu"]))
            if lancer(x["depart"]) == x["attendu"]:
                ok = False; print("DÉPART DÉJÀ JUSTE", L, i)
    if not ok:
        sys.exit(1)
    js = "/* Boss de fin d'île (carte d'aventure). Fichier généré par i18n/boss.py : ne pas modifier à la main. */\n"
    js += "window.TUPLY_BOSS = " + json.dumps(BOSS, ensure_ascii=False, indent=1) + ";\n"
    open(os.path.join(ICI, "..", "www", "content", "boss.js"), "w", encoding="utf-8").write(js)
    print("9 boss × 4 langues vérifiés, www/content/boss.js écrit")
