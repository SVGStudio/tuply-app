/* Boss de fin d'île (carte d'aventure). Fichier généré par i18n/boss.py : ne pas modifier à la main. */
window.TUPLY_BOSS = {
 "fr": [
  {
   "nom": "La tirelire",
   "consigne": "Tu as 125 €. Tu dépenses 37 €, puis tu reçois 3 fois 15 €. Affiche Il reste 133 € (avec print et des virgules), puis le nombre de billets de 20 € que tu peux retirer, puis ce qui reste en pièces.",
   "depart": "argent = 125\n",
   "solution": "argent = 125\nargent -= 37\nargent += 3 * 15\nprint(\"Il reste\", argent, \"€\")\nprint(argent // 20)\nprint(argent % 20)",
   "attendu": "Il reste 133 €\n6\n13",
   "indices": [
    "Utilise -= puis += pour modifier argent.",
    "// donne le nombre de billets, % ce qui reste."
   ]
  },
  {
   "nom": "Le badge",
   "consigne": "Avec prenom = \"léa\" et annee = \"2012\" (un texte !), affiche Badge : LÉA (14 ans en 2026), puis l'initiale en majuscule sur une deuxième ligne.",
   "depart": "prenom = \"léa\"\nannee = \"2012\"\n",
   "solution": "prenom = \"léa\"\nannee = \"2012\"\nprint(f\"Badge : {prenom.upper()} ({2026 - int(annee)} ans en 2026)\")\nprint(prenom[0].upper())",
   "attendu": "Badge : LÉA (14 ans en 2026)\nL",
   "indices": [
    "annee est un texte : convertis-le avec int avant de calculer.",
    "upper() met en majuscules, prenom[0] donne la première lettre."
   ]
  },
  {
   "nom": "Le videur",
   "consigne": "Avec age = 16, accompagne = True et pseudo = \"Zorro\" : affiche Entrée libre si age >= 18, Entrée avec un adulte si age >= 12 et accompagne, sinon Refusé. Ensuite, affiche Pseudo validé si le pseudo contient un o.",
   "depart": "age = 16\naccompagne = True\npseudo = \"Zorro\"\n",
   "solution": "age = 16\naccompagne = True\npseudo = \"Zorro\"\nif age >= 18:\n    print(\"Entrée libre\")\nelif age >= 12 and accompagne:\n    print(\"Entrée avec un adulte\")\nelse:\n    print(\"Refusé\")\nif \"o\" in pseudo:\n    print(\"Pseudo validé\")",
   "attendu": "Entrée avec un adulte\nPseudo validé",
   "indices": [
    "if, puis elif avec and, puis else.",
    "\"o\" in pseudo vaut True si le pseudo contient un o."
   ]
  },
  {
   "nom": "FizzBuzz",
   "consigne": "Pour chaque nombre de 1 à 15 : affiche FizzBuzz s'il est divisible par 3 et par 5, Fizz s'il est divisible par 3, Buzz s'il est divisible par 5, sinon le nombre lui-même.",
   "depart": "for n in range(1, 16):\n    print(n)",
   "solution": "for n in range(1, 16):\n    if n % 3 == 0 and n % 5 == 0:\n        print(\"FizzBuzz\")\n    elif n % 3 == 0:\n        print(\"Fizz\")\n    elif n % 5 == 0:\n        print(\"Buzz\")\n    else:\n        print(n)",
   "attendu": "1\n2\nFizz\n4\nBuzz\nFizz\n7\n8\nFizz\nBuzz\n11\nFizz\n13\n14\nFizzBuzz",
   "indices": [
    "n % 3 == 0 veut dire « divisible par 3 ».",
    "Teste d'abord le cas « par 3 et par 5 », sinon il ne sera jamais atteint."
   ]
  },
  {
   "nom": "Le classement",
   "consigne": "Avec scores = [12, 45, 7, 30, 45, 18] : affiche les 3 meilleurs scores dans une liste triée du plus petit au plus grand, puis combien de scores sont au-dessus de la moyenne.",
   "depart": "scores = [12, 45, 7, 30, 45, 18]\n",
   "solution": "scores = [12, 45, 7, 30, 45, 18]\nprint(sorted(scores)[-3:])\nmoyenne = sum(scores) / len(scores)\nprint(len([s for s in scores if s > moyenne]))",
   "attendu": "[30, 45, 45]\n3",
   "indices": [
    "sorted trie la liste, [-3:] garde les 3 derniers.",
    "La moyenne vaut sum(scores) / len(scores)."
   ]
  },
  {
   "nom": "L'inventaire",
   "consigne": "Le héros boit 2 potions, trouve 5 flèches et 1 bouclier. Mets à jour l'inventaire, affiche chaque objet sous la forme objet : quantité, puis le nombre total d'objets.",
   "depart": "inventaire = {\"épée\": 1, \"potion\": 3, \"flèche\": 12}\n",
   "solution": "inventaire = {\"épée\": 1, \"potion\": 3, \"flèche\": 12}\ninventaire[\"potion\"] -= 2\ninventaire[\"flèche\"] += 5\ninventaire[\"bouclier\"] = 1\nfor objet, n in inventaire.items():\n    print(objet, \":\", n)\nprint(sum(inventaire.values()))",
   "attendu": "épée : 1\npotion : 1\nflèche : 17\nbouclier : 1\n20",
   "indices": [
    "Une nouvelle clé s'ajoute avec inventaire[\"bouclier\"] = 1.",
    "items() donne les paires, values() les quantités."
   ]
  },
  {
   "nom": "La caisse",
   "consigne": "Écris prix_ttc(prix, tva=20) qui renvoie le prix plus la TVA (prix + prix * tva / 100), et total(panier) qui renvoie la somme des prix TTC d'une liste. Affiche total([10, 20, 5]), puis prix_ttc(100, 5.5).",
   "depart": "def prix_ttc(prix, tva=20):\n    pass\n",
   "solution": "def prix_ttc(prix, tva=20):\n    return prix + prix * tva / 100\n\ndef total(panier):\n    s = 0\n    for p in panier:\n        s += prix_ttc(p)\n    return s\n\nprint(total([10, 20, 5]))\nprint(prix_ttc(100, 5.5))",
   "attendu": "42.0\n105.5",
   "indices": [
    "prix_ttc renvoie prix + prix * tva / 100.",
    "total additionne prix_ttc(p) pour chaque prix de la liste."
   ]
  },
  {
   "nom": "Le fichier abîmé",
   "consigne": "Le fichier mesures.txt contient une mesure par ligne, mais certaines lignes sont abîmées. Additionne les nombres valides en ignorant les autres avec try / except, puis affiche la somme et le nombre de lignes ignorées.",
   "depart": "with open(\"mesures.txt\", \"w\") as f:\n    f.write(\"12\\nabc\\n7\\n\\n30\\n\")\n",
   "solution": "with open(\"mesures.txt\", \"w\") as f:\n    f.write(\"12\\nabc\\n7\\n\\n30\\n\")\n\nsomme = 0\nignorees = 0\nwith open(\"mesures.txt\", \"r\") as f:\n    for ligne in f:\n        try:\n            somme += int(ligne)\n        except ValueError:\n            ignorees += 1\nprint(somme)\nprint(ignorees)",
   "attendu": "49\n2",
   "indices": [
    "int(ligne) provoque une ValueError si la ligne n'est pas un nombre.",
    "Compte les erreurs dans le bloc except."
   ]
  },
  {
   "nom": "Le bulletin complet",
   "consigne": "Pour chaque élève, affiche nom : moyenne (mention), avec la moyenne arrondie à 1 chiffre. Mentions : Très bien dès 16, Bien dès 12, Passable dès 10, sinon Insuffisant.",
   "depart": "carnet = {\"Lina\": [14, 16, 12], \"Tom\": [9, 11, 8], \"Sam\": [17, 18, 15]}\n",
   "solution": "carnet = {\"Lina\": [14, 16, 12], \"Tom\": [9, 11, 8], \"Sam\": [17, 18, 15]}\n\ndef mention(moy):\n    if moy >= 16:\n        return \"Très bien\"\n    elif moy >= 12:\n        return \"Bien\"\n    elif moy >= 10:\n        return \"Passable\"\n    return \"Insuffisant\"\n\nfor nom, notes in carnet.items():\n    moy = round(sum(notes) / len(notes), 1)\n    print(f\"{nom} : {moy} ({mention(moy)})\")",
   "attendu": "Lina : 14.0 (Bien)\nTom : 9.3 (Insuffisant)\nSam : 16.7 (Très bien)",
   "indices": [
    "round(x, 1) arrondit à 1 chiffre après la virgule.",
    "Écris une fonction mention(moy), puis une f-string."
   ]
  }
 ],
 "en": [
  {
   "nom": "The piggy bank",
   "consigne": "You have 125 €. You spend 37 €, then you get 3 times 15 €. Display Left: 133 € (with print and commas), then how many 20 € notes you can take out, then what's left in coins.",
   "depart": "money = 125\n",
   "solution": "money = 125\nmoney -= 37\nmoney += 3 * 15\nprint(\"Left:\", money, \"€\")\nprint(money // 20)\nprint(money % 20)",
   "attendu": "Left: 133 €\n6\n13",
   "indices": [
    "Use -= then += to change money.",
    "// gives the number of notes, % what's left."
   ]
  },
  {
   "nom": "The badge",
   "consigne": "With name = \"léa\" and year = \"2012\" (a text!), display Badge: LÉA (14 years old in 2026), then the initial in capitals on a second line.",
   "depart": "name = \"léa\"\nyear = \"2012\"\n",
   "solution": "name = \"léa\"\nyear = \"2012\"\nprint(f\"Badge: {name.upper()} ({2026 - int(year)} years old in 2026)\")\nprint(name[0].upper())",
   "attendu": "Badge: LÉA (14 years old in 2026)\nL",
   "indices": [
    "year is a text: convert it with int before calculating.",
    "upper() makes capitals, name[0] gives the first letter."
   ]
  },
  {
   "nom": "The bouncer",
   "consigne": "With age = 16, with_adult = True and nickname = \"Zorro\": display Free entry if age >= 18, Entry with an adult if age >= 12 and with_adult, otherwise Refused. Then display Nickname approved if the nickname contains an o.",
   "depart": "age = 16\nwith_adult = True\nnickname = \"Zorro\"\n",
   "solution": "age = 16\nwith_adult = True\nnickname = \"Zorro\"\nif age >= 18:\n    print(\"Free entry\")\nelif age >= 12 and with_adult:\n    print(\"Entry with an adult\")\nelse:\n    print(\"Refused\")\nif \"o\" in nickname:\n    print(\"Nickname approved\")",
   "attendu": "Entry with an adult\nNickname approved",
   "indices": [
    "if, then elif with and, then else.",
    "\"o\" in nickname is True if the nickname contains an o."
   ]
  },
  {
   "nom": "FizzBuzz",
   "consigne": "For each number from 1 to 15: display FizzBuzz if it's divisible by 3 and by 5, Fizz if it's divisible by 3, Buzz if it's divisible by 5, otherwise the number itself.",
   "depart": "for n in range(1, 16):\n    print(n)",
   "solution": "for n in range(1, 16):\n    if n % 3 == 0 and n % 5 == 0:\n        print(\"FizzBuzz\")\n    elif n % 3 == 0:\n        print(\"Fizz\")\n    elif n % 5 == 0:\n        print(\"Buzz\")\n    else:\n        print(n)",
   "attendu": "1\n2\nFizz\n4\nBuzz\nFizz\n7\n8\nFizz\nBuzz\n11\nFizz\n13\n14\nFizzBuzz",
   "indices": [
    "n % 3 == 0 means \"divisible by 3\".",
    "Test the \"by 3 and by 5\" case first, otherwise it's never reached."
   ]
  },
  {
   "nom": "The leaderboard",
   "consigne": "With scores = [12, 45, 7, 30, 45, 18]: display the 3 best scores in a list sorted from smallest to largest, then how many scores are above the average.",
   "depart": "scores = [12, 45, 7, 30, 45, 18]\n",
   "solution": "scores = [12, 45, 7, 30, 45, 18]\nprint(sorted(scores)[-3:])\naverage = sum(scores) / len(scores)\nprint(len([s for s in scores if s > average]))",
   "attendu": "[30, 45, 45]\n3",
   "indices": [
    "sorted sorts the list, [-3:] keeps the last 3.",
    "The average is sum(scores) / len(scores)."
   ]
  },
  {
   "nom": "The inventory",
   "consigne": "The hero drinks 2 potions, finds 5 arrows and 1 shield. Update the inventory, display each item as item : quantity, then the total number of items.",
   "depart": "inventory = {\"sword\": 1, \"potion\": 3, \"arrow\": 12}\n",
   "solution": "inventory = {\"sword\": 1, \"potion\": 3, \"arrow\": 12}\ninventory[\"potion\"] -= 2\ninventory[\"arrow\"] += 5\ninventory[\"shield\"] = 1\nfor item, n in inventory.items():\n    print(item, \":\", n)\nprint(sum(inventory.values()))",
   "attendu": "sword : 1\npotion : 1\narrow : 17\nshield : 1\n20",
   "indices": [
    "A new key is added with inventory[\"shield\"] = 1.",
    "items() gives the pairs, values() the quantities."
   ]
  },
  {
   "nom": "The till",
   "consigne": "Write with_tax(price, tax=20) that returns the price plus tax (price + price * tax / 100), and total(basket) that returns the sum of the taxed prices of a list. Display total([10, 20, 5]), then with_tax(100, 5.5).",
   "depart": "def with_tax(price, tax=20):\n    pass\n",
   "solution": "def with_tax(price, tax=20):\n    return price + price * tax / 100\n\ndef total(basket):\n    s = 0\n    for p in basket:\n        s += with_tax(p)\n    return s\n\nprint(total([10, 20, 5]))\nprint(with_tax(100, 5.5))",
   "attendu": "42.0\n105.5",
   "indices": [
    "with_tax returns price + price * tax / 100.",
    "total adds up with_tax(p) for each price in the list."
   ]
  },
  {
   "nom": "The damaged file",
   "consigne": "The file readings.txt has one reading per line, but some lines are damaged. Add up the valid numbers, skipping the others with try / except, then display the sum and the number of skipped lines.",
   "depart": "with open(\"readings.txt\", \"w\") as f:\n    f.write(\"12\\nabc\\n7\\n\\n30\\n\")\n",
   "solution": "with open(\"readings.txt\", \"w\") as f:\n    f.write(\"12\\nabc\\n7\\n\\n30\\n\")\n\ntotal = 0\nskipped = 0\nwith open(\"readings.txt\", \"r\") as f:\n    for line in f:\n        try:\n            total += int(line)\n        except ValueError:\n            skipped += 1\nprint(total)\nprint(skipped)",
   "attendu": "49\n2",
   "indices": [
    "int(line) causes a ValueError if the line isn't a number.",
    "Count the errors in the except block."
   ]
  },
  {
   "nom": "The full report",
   "consigne": "For each pupil, display name : average (rating), with the average rounded to 1 decimal. Ratings: Very good from 16, Good from 12, Pass from 10, otherwise Fail.",
   "depart": "gradebook = {\"Lina\": [14, 16, 12], \"Tom\": [9, 11, 8], \"Sam\": [17, 18, 15]}\n",
   "solution": "gradebook = {\"Lina\": [14, 16, 12], \"Tom\": [9, 11, 8], \"Sam\": [17, 18, 15]}\n\ndef rating(avg):\n    if avg >= 16:\n        return \"Very good\"\n    elif avg >= 12:\n        return \"Good\"\n    elif avg >= 10:\n        return \"Pass\"\n    return \"Fail\"\n\nfor name, grades in gradebook.items():\n    avg = round(sum(grades) / len(grades), 1)\n    print(f\"{name} : {avg} ({rating(avg)})\")",
   "attendu": "Lina : 14.0 (Good)\nTom : 9.3 (Fail)\nSam : 16.7 (Very good)",
   "indices": [
    "round(x, 1) rounds to 1 decimal.",
    "Write a function rating(avg), then an f-string."
   ]
  }
 ],
 "de": [
  {
   "nom": "Das Sparschwein",
   "consigne": "Du hast 125 €. Du gibst 37 € aus und bekommst dann 3 Mal 15 €. Zeig Es bleiben 133 € an (mit print und Kommas), dann wie viele 20-€-Scheine du abheben kannst, dann was als Münzen übrig bleibt.",
   "depart": "geld = 125\n",
   "solution": "geld = 125\ngeld -= 37\ngeld += 3 * 15\nprint(\"Es bleiben\", geld, \"€\")\nprint(geld // 20)\nprint(geld % 20)",
   "attendu": "Es bleiben 133 €\n6\n13",
   "indices": [
    "Nimm -= und dann +=, um geld zu ändern.",
    "// ergibt die Zahl der Scheine, % den Rest."
   ]
  },
  {
   "nom": "Der Ausweis",
   "consigne": "Mit vorname = \"léa\" und jahr = \"2012\" (ein Text!) zeig Ausweis: LÉA (14 Jahre alt in 2026) an, dann in einer zweiten Zeile den Anfangsbuchstaben groß.",
   "depart": "vorname = \"léa\"\njahr = \"2012\"\n",
   "solution": "vorname = \"léa\"\njahr = \"2012\"\nprint(f\"Ausweis: {vorname.upper()} ({2026 - int(jahr)} Jahre alt in 2026)\")\nprint(vorname[0].upper())",
   "attendu": "Ausweis: LÉA (14 Jahre alt in 2026)\nL",
   "indices": [
    "jahr ist ein Text: Wandle ihn mit int um, bevor du rechnest.",
    "upper() macht Großbuchstaben, vorname[0] ist der erste Buchstabe."
   ]
  },
  {
   "nom": "Der Türsteher",
   "consigne": "Mit alter = 16, begleitet = True und nutzer = \"Zorro\": Zeig Freier Eintritt an, wenn alter >= 18, Eintritt mit Erwachsenem, wenn alter >= 12 und begleitet, sonst Abgelehnt. Zeig danach Name bestätigt an, wenn der Name ein o enthält.",
   "depart": "alter = 16\nbegleitet = True\nnutzer = \"Zorro\"\n",
   "solution": "alter = 16\nbegleitet = True\nnutzer = \"Zorro\"\nif alter >= 18:\n    print(\"Freier Eintritt\")\nelif alter >= 12 and begleitet:\n    print(\"Eintritt mit Erwachsenem\")\nelse:\n    print(\"Abgelehnt\")\nif \"o\" in nutzer:\n    print(\"Name bestätigt\")",
   "attendu": "Eintritt mit Erwachsenem\nName bestätigt",
   "indices": [
    "if, dann elif mit and, dann else.",
    "\"o\" in nutzer ist True, wenn der Name ein o enthält."
   ]
  },
  {
   "nom": "FizzBuzz",
   "consigne": "Für jede Zahl von 1 bis 15: Zeig FizzBuzz an, wenn sie durch 3 und durch 5 teilbar ist, Fizz, wenn sie durch 3 teilbar ist, Buzz, wenn sie durch 5 teilbar ist, sonst die Zahl selbst.",
   "depart": "for n in range(1, 16):\n    print(n)",
   "solution": "for n in range(1, 16):\n    if n % 3 == 0 and n % 5 == 0:\n        print(\"FizzBuzz\")\n    elif n % 3 == 0:\n        print(\"Fizz\")\n    elif n % 5 == 0:\n        print(\"Buzz\")\n    else:\n        print(n)",
   "attendu": "1\n2\nFizz\n4\nBuzz\nFizz\n7\n8\nFizz\nBuzz\n11\nFizz\n13\n14\nFizzBuzz",
   "indices": [
    "n % 3 == 0 heißt „durch 3 teilbar“.",
    "Prüf zuerst den Fall „durch 3 und durch 5“, sonst wird er nie erreicht."
   ]
  },
  {
   "nom": "Die Rangliste",
   "consigne": "Mit punkte = [12, 45, 7, 30, 45, 18]: Zeig die 3 besten Ergebnisse in einer Liste an, von klein nach groß sortiert, dann wie viele Ergebnisse über dem Durchschnitt liegen.",
   "depart": "punkte = [12, 45, 7, 30, 45, 18]\n",
   "solution": "punkte = [12, 45, 7, 30, 45, 18]\nprint(sorted(punkte)[-3:])\nschnitt = sum(punkte) / len(punkte)\nprint(len([p for p in punkte if p > schnitt]))",
   "attendu": "[30, 45, 45]\n3",
   "indices": [
    "sorted sortiert die Liste, [-3:] behält die letzten 3.",
    "Der Durchschnitt ist sum(punkte) / len(punkte)."
   ]
  },
  {
   "nom": "Das Inventar",
   "consigne": "Der Held trinkt 2 Tränke, findet 5 Pfeile und 1 Schild. Aktualisiere das Inventar, zeig jedes Objekt als objekt : anzahl an, dann die Gesamtzahl der Objekte.",
   "depart": "inventar = {\"Schwert\": 1, \"Trank\": 3, \"Pfeil\": 12}\n",
   "solution": "inventar = {\"Schwert\": 1, \"Trank\": 3, \"Pfeil\": 12}\ninventar[\"Trank\"] -= 2\ninventar[\"Pfeil\"] += 5\ninventar[\"Schild\"] = 1\nfor objekt, n in inventar.items():\n    print(objekt, \":\", n)\nprint(sum(inventar.values()))",
   "attendu": "Schwert : 1\nTrank : 1\nPfeil : 17\nSchild : 1\n20",
   "indices": [
    "Ein neuer Schlüssel kommt mit inventar[\"Schild\"] = 1 dazu.",
    "items() liefert die Paare, values() die Anzahlen."
   ]
  },
  {
   "nom": "Die Kasse",
   "consigne": "Schreib brutto(preis, mwst=20), die den Preis plus Mehrwertsteuer zurückgibt (preis + preis * mwst / 100), und summe(korb), die die Summe der Bruttopreise einer Liste zurückgibt. Zeig summe([10, 20, 5]) an, dann brutto(100, 5.5).",
   "depart": "def brutto(preis, mwst=20):\n    pass\n",
   "solution": "def brutto(preis, mwst=20):\n    return preis + preis * mwst / 100\n\ndef summe(korb):\n    s = 0\n    for p in korb:\n        s += brutto(p)\n    return s\n\nprint(summe([10, 20, 5]))\nprint(brutto(100, 5.5))",
   "attendu": "42.0\n105.5",
   "indices": [
    "brutto gibt preis + preis * mwst / 100 zurück.",
    "summe addiert brutto(p) für jeden Preis der Liste."
   ]
  },
  {
   "nom": "Die beschädigte Datei",
   "consigne": "Die Datei messungen.txt enthält eine Messung pro Zeile, aber manche Zeilen sind beschädigt. Addiere die gültigen Zahlen und überspring die anderen mit try / except. Zeig dann die Summe und die Zahl der übersprungenen Zeilen an.",
   "depart": "with open(\"messungen.txt\", \"w\") as f:\n    f.write(\"12\\nabc\\n7\\n\\n30\\n\")\n",
   "solution": "with open(\"messungen.txt\", \"w\") as f:\n    f.write(\"12\\nabc\\n7\\n\\n30\\n\")\n\nsumme = 0\nuebersprungen = 0\nwith open(\"messungen.txt\", \"r\") as f:\n    for zeile in f:\n        try:\n            summe += int(zeile)\n        except ValueError:\n            uebersprungen += 1\nprint(summe)\nprint(uebersprungen)",
   "attendu": "49\n2",
   "indices": [
    "int(zeile) löst einen ValueError aus, wenn die Zeile keine Zahl ist.",
    "Zähl die Fehler im except-Block."
   ]
  },
  {
   "nom": "Das komplette Zeugnis",
   "consigne": "Zeig für jeden Schüler name : durchschnitt (bewertung) an, mit dem Durchschnitt auf 1 Stelle gerundet. Bewertungen: Sehr gut ab 16, Gut ab 12, Bestanden ab 10, sonst Nicht bestanden.",
   "depart": "notenbuch = {\"Lina\": [14, 16, 12], \"Tom\": [9, 11, 8], \"Sam\": [17, 18, 15]}\n",
   "solution": "notenbuch = {\"Lina\": [14, 16, 12], \"Tom\": [9, 11, 8], \"Sam\": [17, 18, 15]}\n\ndef bewertung(schnitt):\n    if schnitt >= 16:\n        return \"Sehr gut\"\n    elif schnitt >= 12:\n        return \"Gut\"\n    elif schnitt >= 10:\n        return \"Bestanden\"\n    return \"Nicht bestanden\"\n\nfor name, noten in notenbuch.items():\n    schnitt = round(sum(noten) / len(noten), 1)\n    print(f\"{name} : {schnitt} ({bewertung(schnitt)})\")",
   "attendu": "Lina : 14.0 (Gut)\nTom : 9.3 (Nicht bestanden)\nSam : 16.7 (Sehr gut)",
   "indices": [
    "round(x, 1) rundet auf 1 Nachkommastelle.",
    "Schreib eine Funktion bewertung(schnitt), dann einen f-String."
   ]
  }
 ],
 "es": [
  {
   "nom": "La hucha",
   "consigne": "Tienes 125 €. Gastas 37 € y luego recibes 3 veces 15 €. Muestra Quedan 133 € (con print y comas), luego cuántos billetes de 20 € puedes sacar y luego lo que queda en monedas.",
   "depart": "dinero = 125\n",
   "solution": "dinero = 125\ndinero -= 37\ndinero += 3 * 15\nprint(\"Quedan\", dinero, \"€\")\nprint(dinero // 20)\nprint(dinero % 20)",
   "attendu": "Quedan 133 €\n6\n13",
   "indices": [
    "Usa -= y luego += para cambiar dinero.",
    "// da el número de billetes, % lo que sobra."
   ]
  },
  {
   "nom": "La credencial",
   "consigne": "Con nombre = \"léa\" y anio = \"2012\" (¡un texto!), muestra Credencial: LÉA (14 años en 2026) y luego la inicial en mayúscula en una segunda línea.",
   "depart": "nombre = \"léa\"\nanio = \"2012\"\n",
   "solution": "nombre = \"léa\"\nanio = \"2012\"\nprint(f\"Credencial: {nombre.upper()} ({2026 - int(anio)} años en 2026)\")\nprint(nombre[0].upper())",
   "attendu": "Credencial: LÉA (14 años en 2026)\nL",
   "indices": [
    "anio es un texto: conviértelo con int antes de calcular.",
    "upper() pone mayúsculas, nombre[0] da la primera letra."
   ]
  },
  {
   "nom": "El portero",
   "consigne": "Con edad = 16, acompanado = True y alias = \"Zorro\": muestra Entrada libre si edad >= 18, Entrada con un adulto si edad >= 12 y acompanado, si no Rechazado. Después, muestra Alias válido si el alias contiene una o.",
   "depart": "edad = 16\nacompanado = True\nalias = \"Zorro\"\n",
   "solution": "edad = 16\nacompanado = True\nalias = \"Zorro\"\nif edad >= 18:\n    print(\"Entrada libre\")\nelif edad >= 12 and acompanado:\n    print(\"Entrada con un adulto\")\nelse:\n    print(\"Rechazado\")\nif \"o\" in alias:\n    print(\"Alias válido\")",
   "attendu": "Entrada con un adulto\nAlias válido",
   "indices": [
    "if, luego elif con and, luego else.",
    "\"o\" in alias vale True si el alias contiene una o."
   ]
  },
  {
   "nom": "FizzBuzz",
   "consigne": "Para cada número del 1 al 15: muestra FizzBuzz si es divisible entre 3 y entre 5, Fizz si es divisible entre 3, Buzz si es divisible entre 5 y, si no, el propio número.",
   "depart": "for n in range(1, 16):\n    print(n)",
   "solution": "for n in range(1, 16):\n    if n % 3 == 0 and n % 5 == 0:\n        print(\"FizzBuzz\")\n    elif n % 3 == 0:\n        print(\"Fizz\")\n    elif n % 5 == 0:\n        print(\"Buzz\")\n    else:\n        print(n)",
   "attendu": "1\n2\nFizz\n4\nBuzz\nFizz\n7\n8\nFizz\nBuzz\n11\nFizz\n13\n14\nFizzBuzz",
   "indices": [
    "n % 3 == 0 significa «divisible entre 3».",
    "Comprueba primero el caso «entre 3 y entre 5», si no, nunca se alcanza."
   ]
  },
  {
   "nom": "La clasificación",
   "consigne": "Con puntos = [12, 45, 7, 30, 45, 18]: muestra las 3 mejores puntuaciones en una lista ordenada de menor a mayor y luego cuántas puntuaciones están por encima de la media.",
   "depart": "puntos = [12, 45, 7, 30, 45, 18]\n",
   "solution": "puntos = [12, 45, 7, 30, 45, 18]\nprint(sorted(puntos)[-3:])\nmedia = sum(puntos) / len(puntos)\nprint(len([p for p in puntos if p > media]))",
   "attendu": "[30, 45, 45]\n3",
   "indices": [
    "sorted ordena la lista, [-3:] se queda con las 3 últimas.",
    "La media es sum(puntos) / len(puntos)."
   ]
  },
  {
   "nom": "El inventario",
   "consigne": "El héroe bebe 2 pociones, encuentra 5 flechas y 1 escudo. Actualiza el inventario, muestra cada objeto con la forma objeto : cantidad y luego el número total de objetos.",
   "depart": "inventario = {\"espada\": 1, \"poción\": 3, \"flecha\": 12}\n",
   "solution": "inventario = {\"espada\": 1, \"poción\": 3, \"flecha\": 12}\ninventario[\"poción\"] -= 2\ninventario[\"flecha\"] += 5\ninventario[\"escudo\"] = 1\nfor objeto, n in inventario.items():\n    print(objeto, \":\", n)\nprint(sum(inventario.values()))",
   "attendu": "espada : 1\npoción : 1\nflecha : 17\nescudo : 1\n20",
   "indices": [
    "Una clave nueva se añade con inventario[\"escudo\"] = 1.",
    "items() da los pares, values() las cantidades."
   ]
  },
  {
   "nom": "La caja",
   "consigne": "Escribe precio_con_iva(precio, iva=20), que devuelve el precio más el IVA (precio + precio * iva / 100), y total(cesta), que devuelve la suma de los precios con IVA de una lista. Muestra total([10, 20, 5]) y luego precio_con_iva(100, 5.5).",
   "depart": "def precio_con_iva(precio, iva=20):\n    pass\n",
   "solution": "def precio_con_iva(precio, iva=20):\n    return precio + precio * iva / 100\n\ndef total(cesta):\n    s = 0\n    for p in cesta:\n        s += precio_con_iva(p)\n    return s\n\nprint(total([10, 20, 5]))\nprint(precio_con_iva(100, 5.5))",
   "attendu": "42.0\n105.5",
   "indices": [
    "precio_con_iva devuelve precio + precio * iva / 100.",
    "total suma precio_con_iva(p) para cada precio de la lista."
   ]
  },
  {
   "nom": "El archivo dañado",
   "consigne": "El archivo medidas.txt tiene una medida por línea, pero algunas líneas están dañadas. Suma los números válidos y salta los demás con try / except. Luego muestra la suma y el número de líneas saltadas.",
   "depart": "with open(\"medidas.txt\", \"w\") as f:\n    f.write(\"12\\nabc\\n7\\n\\n30\\n\")\n",
   "solution": "with open(\"medidas.txt\", \"w\") as f:\n    f.write(\"12\\nabc\\n7\\n\\n30\\n\")\n\nsuma = 0\nsaltadas = 0\nwith open(\"medidas.txt\", \"r\") as f:\n    for linea in f:\n        try:\n            suma += int(linea)\n        except ValueError:\n            saltadas += 1\nprint(suma)\nprint(saltadas)",
   "attendu": "49\n2",
   "indices": [
    "int(linea) provoca un ValueError si la línea no es un número.",
    "Cuenta los errores en el bloque except."
   ]
  },
  {
   "nom": "El boletín completo",
   "consigne": "Para cada alumno, muestra nombre : media (calificación), con la media redondeada a 1 decimal. Calificaciones: Sobresaliente desde 16, Notable desde 12, Aprobado desde 10, si no Suspenso.",
   "depart": "cuaderno = {\"Lina\": [14, 16, 12], \"Tom\": [9, 11, 8], \"Sam\": [17, 18, 15]}\n",
   "solution": "cuaderno = {\"Lina\": [14, 16, 12], \"Tom\": [9, 11, 8], \"Sam\": [17, 18, 15]}\n\ndef calificacion(med):\n    if med >= 16:\n        return \"Sobresaliente\"\n    elif med >= 12:\n        return \"Notable\"\n    elif med >= 10:\n        return \"Aprobado\"\n    return \"Suspenso\"\n\nfor nombre, notas in cuaderno.items():\n    med = round(sum(notas) / len(notas), 1)\n    print(f\"{nombre} : {med} ({calificacion(med)})\")",
   "attendu": "Lina : 14.0 (Notable)\nTom : 9.3 (Suspenso)\nSam : 16.7 (Sobresaliente)",
   "indices": [
    "round(x, 1) redondea a 1 decimal.",
    "Escribe una función calificacion(med) y luego una f-string."
   ]
  }
 ]
};
