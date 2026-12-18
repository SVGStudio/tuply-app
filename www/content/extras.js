/* Mode histoire et mini-jeux. Fichier généré par i18n/extras.py : ne pas modifier à la main. */
window.TUPLY_EXTRAS = {
 "fr": {
  "histoire": [
   {
    "titre": "Le réveil",
    "avant": [
     [
      "tupi",
      "Où suis-je ? Tout est fait de lignes de code…"
     ],
     [
      "glitch",
      "Hé hé ! J'ai effacé tes souvenirs, petite boucle. Ici, rien ne marche sans Python."
     ],
     [
      "tupi",
      "Aide-moi à retrouver la parole : il faut apprendre print !"
     ]
    ],
    "apres": [
     [
      "tupi",
      "J'ai battu la tirelire ! Je sais compter et afficher."
     ],
     [
      "glitch",
      "Profite bien… les textes, eux, je les ai tous mélangés !"
     ]
    ]
   },
   {
    "titre": "La forêt des mots",
    "avant": [
     [
      "tupi",
      "Des lettres partout, accrochées aux arbres !"
     ],
     [
      "glitch",
      "Bonne chance pour les remettre en ordre. Majuscules, minuscules, tout est en vrac !"
     ]
    ],
    "apres": [
     [
      "tupi",
      "Les mots sont rangés et mon badge est prêt !"
     ],
     [
      "glitch",
      "Grr. Mais au carrefour, tu ne sauras jamais quel chemin prendre."
     ]
    ]
   },
   {
    "titre": "Le carrefour",
    "avant": [
     [
      "tupi",
      "Trois chemins… et aucun panneau."
     ],
     [
      "tupi",
      "Avec if, elif et else, je vais choisir le bon !"
     ]
    ],
    "apres": [
     [
      "tupi",
      "Le videur m'a laissé passer !"
     ],
     [
      "glitch",
      "Tu ne sortiras jamais de ma boucle infinie, hé hé hé…"
     ]
    ]
   },
   {
    "titre": "La spirale",
    "avant": [
     [
      "tupi",
      "Tout recommence encore et encore… je tourne en rond !"
     ],
     [
      "tupi",
      "for et while vont m'aider à compter les tours… et à m'arrêter."
     ]
    ],
    "apres": [
     [
      "tupi",
      "FizzBuzz est vaincu, la spirale est brisée !"
     ],
     [
      "glitch",
      "Mes listes de pièges t'attendent au port…"
     ]
    ]
   },
   {
    "titre": "Le port des listes",
    "avant": [
     [
      "tupi",
      "Des caisses partout, à trier et à ranger."
     ],
     [
      "glitch",
      "Elles sont toutes dans le désordre, bonne chance !"
     ]
    ],
    "apres": [
     [
      "tupi",
      "Le classement est fait, les bateaux peuvent partir !"
     ],
     [
      "glitch",
      "Tu ne trouveras jamais la clé de mon coffre…"
     ]
    ]
   },
   {
    "titre": "La bibliothèque",
    "avant": [
     [
      "tupi",
      "Chaque livre a une étiquette… c'est un dictionnaire géant !"
     ],
     [
      "tupi",
      "Avec les clés, je vais retrouver ce que je cherche."
     ]
    ],
    "apres": [
     [
      "tupi",
      "L'inventaire est complet ! Le coffre s'ouvre."
     ],
     [
      "glitch",
      "Il te faut encore des sorts pour aller plus loin…"
     ]
    ]
   },
   {
    "titre": "La tour des sorts",
    "avant": [
     [
      "tupi",
      "Ici, on écrit ses propres sorts : des fonctions !"
     ],
     [
      "tupi",
      "Un nom, des paramètres, un return… je peux tout réutiliser."
     ]
    ],
    "apres": [
     [
      "tupi",
      "La caisse calcule toute seule, mes sorts marchent !"
     ],
     [
      "glitch",
      "Et si je cassais tout ? Mes erreurs vont pleuvoir !"
     ]
    ]
   },
   {
    "titre": "La tempête de bugs",
    "avant": [
     [
      "glitch",
      "Voici ma tempête ! Des erreurs partout !"
     ],
     [
      "tupi",
      "Pas de panique : je lis le message, je comprends, et try me protège."
     ]
    ],
    "apres": [
     [
      "tupi",
      "Le fichier abîmé est réparé, la tempête se calme."
     ],
     [
      "glitch",
      "Il reste mon dernier défi… le bulletin complet !"
     ]
    ]
   },
   {
    "titre": "Le retour",
    "avant": [
     [
      "tupi",
      "Je me souviens de tout maintenant !"
     ],
     [
      "tupi",
      "Un dernier projet et je rentre chez moi."
     ]
    ],
    "apres": [
     [
      "glitch",
      "D'accord, d'accord… tu as gagné. Tu codes vraiment bien !"
     ],
     [
      "tupi",
      "Merci de m'avoir aidé. On continue à coder ensemble ?"
     ]
    ]
   }
  ],
  "jeux": [
   {
    "id": "score",
    "type": "score",
    "apres": "modifier-variable",
    "emoji": "🏀",
    "nom": "Le marqueur de basket",
    "desc": "Calcule le score du match",
    "vars": [
     "deux",
     "trois"
    ],
    "consigne": "Le jeu donne deux (nombre de paniers à 2 points) et trois (nombre de paniers à 3 points). Calcule points, puis affiche-le avec print.",
    "depart": "points = 0\nprint(points)",
    "solution": "points = deux * 2 + trois * 3\nprint(points)"
   },
   {
    "id": "devine",
    "type": "devine",
    "apres": "elif",
    "emoji": "🔢",
    "nom": "Devine le nombre",
    "desc": "Trouve le nombre secret entre 1 et 50",
    "vars": [
     "secret",
     "essai"
    ],
    "mots": [
     "Plus grand",
     "Plus petit",
     "Bravo !"
    ],
    "consigne": "Le jeu donne secret et essai (ton nombre). Affiche Plus grand si essai est trop petit, Plus petit s'il est trop grand, et Bravo ! si c'est le bon.",
    "depart": "if essai == secret:\n    print(\"Bravo !\")",
    "solution": "if essai < secret:\n    print(\"Plus grand\")\nelif essai > secret:\n    print(\"Plus petit\")\nelse:\n    print(\"Bravo !\")"
   },
   {
    "id": "pfc",
    "type": "pfc",
    "apres": "logique",
    "emoji": "✊",
    "nom": "Pierre, feuille, ciseaux",
    "desc": "Joue contre le téléphone",
    "vars": [
     "moi",
     "ordi"
    ],
    "coups": [
     "pierre",
     "feuille",
     "ciseaux"
    ],
    "mots": [
     "Gagné",
     "Perdu",
     "Égalité"
    ],
    "consigne": "Le jeu donne moi (ton coup) et ordi (celui du téléphone) : \"pierre\", \"feuille\" ou \"ciseaux\". La pierre bat les ciseaux, la feuille bat la pierre, les ciseaux battent la feuille. Affiche Égalité, Gagné ou Perdu.",
    "depart": "if moi == ordi:\n    print(\"Égalité\")\nelse:\n    print(\"Perdu\")",
    "solution": "if moi == ordi:\n    print(\"Égalité\")\nelif (moi == \"pierre\" and ordi == \"ciseaux\") or (moi == \"feuille\" and ordi == \"pierre\") or (moi == \"ciseaux\" and ordi == \"feuille\"):\n    print(\"Gagné\")\nelse:\n    print(\"Perdu\")"
   },
   {
    "id": "fusee",
    "type": "fusee",
    "apres": "range-avance",
    "emoji": "🚀",
    "nom": "Lance la fusée",
    "desc": "Le compte à rebours, c'est toi qui le codes",
    "vars": [
     "n"
    ],
    "mots": [
     "Décollage !"
    ],
    "consigne": "Le jeu donne n. Affiche le compte à rebours de n jusqu'à 1 (un nombre par ligne), puis Décollage !",
    "depart": "print(\"Décollage !\")",
    "solution": "for i in range(n, 0, -1):\n    print(i)\nprint(\"Décollage !\")"
   },
   {
    "id": "pendu",
    "type": "pendu",
    "apres": "listes-boucle",
    "emoji": "🔤",
    "nom": "Le mot mystère",
    "desc": "Devine le mot lettre par lettre",
    "vars": [
     "mot",
     "lettres"
    ],
    "liste": [
     "python",
     "boucle",
     "liste",
     "variable",
     "fonction",
     "tortue"
    ],
    "consigne": "Le jeu donne mot (le mot à deviner) et lettres (la liste des lettres déjà proposées). Affiche le mot en remplaçant chaque lettre pas encore trouvée par _ (exemple : p_t___).",
    "depart": "print(mot)",
    "solution": "affichage = \"\"\nfor c in mot:\n    if c in lettres:\n        affichage += c\n    else:\n        affichage += \"_\"\nprint(affichage)"
   }
  ]
 },
 "en": {
  "histoire": [
   {
    "titre": "Waking up",
    "avant": [
     [
      "tupi",
      "Where am I? Everything is made of lines of code…"
     ],
     [
      "glitch",
      "Hehe! I erased your memories, little loop. Nothing works here without Python."
     ],
     [
      "tupi",
      "Help me find my voice: we need to learn print!"
     ]
    ],
    "apres": [
     [
      "tupi",
      "I beat the piggy bank! I can count and print."
     ],
     [
      "glitch",
      "Enjoy it… I've jumbled up all the text!"
     ]
    ]
   },
   {
    "titre": "The word forest",
    "avant": [
     [
      "tupi",
      "Letters everywhere, hanging from the trees!"
     ],
     [
      "glitch",
      "Good luck putting them back. Uppercase, lowercase, it's all a mess!"
     ]
    ],
    "apres": [
     [
      "tupi",
      "The words are tidy and my badge is ready!"
     ],
     [
      "glitch",
      "Grr. But at the crossroads, you'll never know which way to go."
     ]
    ]
   },
   {
    "titre": "The crossroads",
    "avant": [
     [
      "tupi",
      "Three paths… and no signs."
     ],
     [
      "tupi",
      "With if, elif and else, I'll pick the right one!"
     ]
    ],
    "apres": [
     [
      "tupi",
      "The bouncer let me through!"
     ],
     [
      "glitch",
      "You'll never escape my infinite loop, hehehe…"
     ]
    ]
   },
   {
    "titre": "The spiral",
    "avant": [
     [
      "tupi",
      "Everything starts over and over… I'm going in circles!"
     ],
     [
      "tupi",
      "for and while will help me count the laps… and stop."
     ]
    ],
    "apres": [
     [
      "tupi",
      "FizzBuzz is beaten, the spiral is broken!"
     ],
     [
      "glitch",
      "My lists of traps are waiting for you at the harbor…"
     ]
    ]
   },
   {
    "titre": "The list harbor",
    "avant": [
     [
      "tupi",
      "Crates everywhere, to sort and store."
     ],
     [
      "glitch",
      "They're all out of order, good luck!"
     ]
    ],
    "apres": [
     [
      "tupi",
      "The ranking is done, the boats can leave!"
     ],
     [
      "glitch",
      "You'll never find the key to my chest…"
     ]
    ]
   },
   {
    "titre": "The library",
    "avant": [
     [
      "tupi",
      "Every book has a label… it's a giant dictionary!"
     ],
     [
      "tupi",
      "With keys, I'll find what I'm looking for."
     ]
    ],
    "apres": [
     [
      "tupi",
      "The inventory is complete! The chest opens."
     ],
     [
      "glitch",
      "You still need spells to go further…"
     ]
    ]
   },
   {
    "titre": "The spell tower",
    "avant": [
     [
      "tupi",
      "Here, you write your own spells: functions!"
     ],
     [
      "tupi",
      "A name, parameters, a return… I can reuse everything."
     ]
    ],
    "apres": [
     [
      "tupi",
      "The till counts by itself, my spells work!"
     ],
     [
      "glitch",
      "What if I broke everything? My errors will rain down!"
     ]
    ]
   },
   {
    "titre": "The bug storm",
    "avant": [
     [
      "glitch",
      "Here's my storm! Errors everywhere!"
     ],
     [
      "tupi",
      "Don't panic: I read the message, I understand, and try protects me."
     ]
    ],
    "apres": [
     [
      "tupi",
      "The broken file is fixed, the storm calms down."
     ],
     [
      "glitch",
      "There's still my last challenge… the full report card!"
     ]
    ]
   },
   {
    "titre": "Homecoming",
    "avant": [
     [
      "tupi",
      "I remember everything now!"
     ],
     [
      "tupi",
      "One last project and I'm going home."
     ]
    ],
    "apres": [
     [
      "glitch",
      "Okay, okay… you win. You really code well!"
     ],
     [
      "tupi",
      "Thanks for helping me. Shall we keep coding together?"
     ]
    ]
   }
  ],
  "jeux": [
   {
    "id": "score",
    "type": "score",
    "apres": "modifier-variable",
    "emoji": "🏀",
    "nom": "Basketball scorer",
    "desc": "Work out the match score",
    "vars": [
     "two",
     "three"
    ],
    "consigne": "The game gives two (number of 2-point baskets) and three (number of 3-point baskets). Compute points, then print it.",
    "depart": "points = 0\nprint(points)",
    "solution": "points = two * 2 + three * 3\nprint(points)"
   },
   {
    "id": "devine",
    "type": "devine",
    "apres": "elif",
    "emoji": "🔢",
    "nom": "Guess the number",
    "desc": "Find the secret number between 1 and 50",
    "vars": [
     "secret",
     "guess"
    ],
    "mots": [
     "Higher",
     "Lower",
     "Well done!"
    ],
    "consigne": "The game gives secret and guess (your number). Print Higher if guess is too small, Lower if it's too big, and Well done! if it's right.",
    "depart": "if guess == secret:\n    print(\"Well done!\")",
    "solution": "if guess < secret:\n    print(\"Higher\")\nelif guess > secret:\n    print(\"Lower\")\nelse:\n    print(\"Well done!\")"
   },
   {
    "id": "pfc",
    "type": "pfc",
    "apres": "logique",
    "emoji": "✊",
    "nom": "Rock, paper, scissors",
    "desc": "Play against the phone",
    "vars": [
     "me",
     "cpu"
    ],
    "coups": [
     "rock",
     "paper",
     "scissors"
    ],
    "mots": [
     "Won",
     "Lost",
     "Draw"
    ],
    "consigne": "The game gives me (your move) and cpu (the phone's): \"rock\", \"paper\" or \"scissors\". Rock beats scissors, paper beats rock, scissors beat paper. Print Draw, Won or Lost.",
    "depart": "if me == cpu:\n    print(\"Draw\")\nelse:\n    print(\"Lost\")",
    "solution": "if me == cpu:\n    print(\"Draw\")\nelif (me == \"rock\" and cpu == \"scissors\") or (me == \"paper\" and cpu == \"rock\") or (me == \"scissors\" and cpu == \"paper\"):\n    print(\"Won\")\nelse:\n    print(\"Lost\")"
   },
   {
    "id": "fusee",
    "type": "fusee",
    "apres": "range-avance",
    "emoji": "🚀",
    "nom": "Launch the rocket",
    "desc": "You code the countdown",
    "vars": [
     "n"
    ],
    "mots": [
     "Liftoff!"
    ],
    "consigne": "The game gives n. Print the countdown from n down to 1 (one number per line), then Liftoff!",
    "depart": "print(\"Liftoff!\")",
    "solution": "for i in range(n, 0, -1):\n    print(i)\nprint(\"Liftoff!\")"
   },
   {
    "id": "pendu",
    "type": "pendu",
    "apres": "listes-boucle",
    "emoji": "🔤",
    "nom": "Mystery word",
    "desc": "Guess the word letter by letter",
    "vars": [
     "word",
     "letters"
    ],
    "liste": [
     "python",
     "loop",
     "list",
     "variable",
     "function",
     "turtle"
    ],
    "consigne": "The game gives word (the word to guess) and letters (the list of letters already tried). Print the word, replacing each letter not found yet with _ (example: p_t___).",
    "depart": "print(word)",
    "solution": "display = \"\"\nfor c in word:\n    if c in letters:\n        display += c\n    else:\n        display += \"_\"\nprint(display)"
   }
  ]
 },
 "de": {
  "histoire": [
   {
    "titre": "Das Erwachen",
    "avant": [
     [
      "tupi",
      "Wo bin ich? Alles besteht aus Codezeilen…"
     ],
     [
      "glitch",
      "Hehe! Ich habe deine Erinnerungen gelöscht, kleine Schleife. Hier geht nichts ohne Python."
     ],
     [
      "tupi",
      "Hilf mir, meine Stimme wiederzufinden: Wir müssen print lernen!"
     ]
    ],
    "apres": [
     [
      "tupi",
      "Ich habe das Sparschwein besiegt! Ich kann rechnen und ausgeben."
     ],
     [
      "glitch",
      "Freu dich nicht zu früh… die Texte habe ich alle durcheinandergebracht!"
     ]
    ]
   },
   {
    "titre": "Der Wörterwald",
    "avant": [
     [
      "tupi",
      "Überall Buchstaben, die an den Bäumen hängen!"
     ],
     [
      "glitch",
      "Viel Glück beim Ordnen. Groß, klein, alles durcheinander!"
     ]
    ],
    "apres": [
     [
      "tupi",
      "Die Wörter sind geordnet und mein Ausweis ist fertig!"
     ],
     [
      "glitch",
      "Grr. Aber an der Kreuzung weißt du nie, welchen Weg du nehmen sollst."
     ]
    ]
   },
   {
    "titre": "Die Kreuzung",
    "avant": [
     [
      "tupi",
      "Drei Wege… und kein Schild."
     ],
     [
      "tupi",
      "Mit if, elif und else finde ich den richtigen!"
     ]
    ],
    "apres": [
     [
      "tupi",
      "Der Türsteher hat mich durchgelassen!"
     ],
     [
      "glitch",
      "Aus meiner Endlosschleife kommst du nie raus, hehehe…"
     ]
    ]
   },
   {
    "titre": "Die Spirale",
    "avant": [
     [
      "tupi",
      "Alles fängt immer wieder von vorne an… ich drehe mich im Kreis!"
     ],
     [
      "tupi",
      "for und while helfen mir, die Runden zu zählen… und anzuhalten."
     ]
    ],
    "apres": [
     [
      "tupi",
      "FizzBuzz ist besiegt, die Spirale ist zerbrochen!"
     ],
     [
      "glitch",
      "Meine Listen voller Fallen warten im Hafen auf dich…"
     ]
    ]
   },
   {
    "titre": "Der Listenhafen",
    "avant": [
     [
      "tupi",
      "Überall Kisten zum Sortieren und Einräumen."
     ],
     [
      "glitch",
      "Sie sind alle durcheinander, viel Glück!"
     ]
    ],
    "apres": [
     [
      "tupi",
      "Die Rangliste steht, die Schiffe können ablegen!"
     ],
     [
      "glitch",
      "Den Schlüssel zu meiner Truhe findest du nie…"
     ]
    ]
   },
   {
    "titre": "Die Bibliothek",
    "avant": [
     [
      "tupi",
      "Jedes Buch hat ein Etikett… ein riesiges Wörterbuch!"
     ],
     [
      "tupi",
      "Mit den Schlüsseln finde ich, was ich suche."
     ]
    ],
    "apres": [
     [
      "tupi",
      "Das Inventar ist vollständig! Die Truhe geht auf."
     ],
     [
      "glitch",
      "Du brauchst noch Zaubersprüche, um weiterzukommen…"
     ]
    ]
   },
   {
    "titre": "Der Zauberturm",
    "avant": [
     [
      "tupi",
      "Hier schreibt man eigene Zaubersprüche: Funktionen!"
     ],
     [
      "tupi",
      "Ein Name, Parameter, ein return… ich kann alles wiederverwenden."
     ]
    ],
    "apres": [
     [
      "tupi",
      "Die Kasse rechnet von selbst, meine Zauber wirken!"
     ],
     [
      "glitch",
      "Und wenn ich alles kaputt mache? Meine Fehler werden nur so regnen!"
     ]
    ]
   },
   {
    "titre": "Der Bugsturm",
    "avant": [
     [
      "glitch",
      "Hier ist mein Sturm! Überall Fehler!"
     ],
     [
      "tupi",
      "Keine Panik: Ich lese die Meldung, verstehe sie, und try schützt mich."
     ]
    ],
    "apres": [
     [
      "tupi",
      "Die kaputte Datei ist repariert, der Sturm legt sich."
     ],
     [
      "glitch",
      "Es bleibt meine letzte Challenge… das ganze Zeugnis!"
     ]
    ]
   },
   {
    "titre": "Die Heimkehr",
    "avant": [
     [
      "tupi",
      "Jetzt erinnere ich mich an alles!"
     ],
     [
      "tupi",
      "Ein letztes Projekt, dann gehe ich nach Hause."
     ]
    ],
    "apres": [
     [
      "glitch",
      "Na gut, na gut… du hast gewonnen. Du programmierst echt gut!"
     ],
     [
      "tupi",
      "Danke für deine Hilfe. Programmieren wir weiter zusammen?"
     ]
    ]
   }
  ],
  "jeux": [
   {
    "id": "score",
    "type": "score",
    "apres": "modifier-variable",
    "emoji": "🏀",
    "nom": "Basketball-Zähler",
    "desc": "Berechne den Spielstand",
    "vars": [
     "zwei",
     "drei"
    ],
    "consigne": "Das Spiel gibt zwei (Anzahl der 2-Punkte-Körbe) und drei (Anzahl der 3-Punkte-Körbe). Berechne punkte und gib es mit print aus.",
    "depart": "punkte = 0\nprint(punkte)",
    "solution": "punkte = zwei * 2 + drei * 3\nprint(punkte)"
   },
   {
    "id": "devine",
    "type": "devine",
    "apres": "elif",
    "emoji": "🔢",
    "nom": "Zahlenraten",
    "desc": "Finde die geheime Zahl zwischen 1 und 50",
    "vars": [
     "geheim",
     "tipp"
    ],
    "mots": [
     "Größer",
     "Kleiner",
     "Super!"
    ],
    "consigne": "Das Spiel gibt geheim und tipp (deine Zahl). Gib Größer aus, wenn tipp zu klein ist, Kleiner, wenn er zu groß ist, und Super!, wenn er stimmt.",
    "depart": "if tipp == geheim:\n    print(\"Super!\")",
    "solution": "if tipp < geheim:\n    print(\"Größer\")\nelif tipp > geheim:\n    print(\"Kleiner\")\nelse:\n    print(\"Super!\")"
   },
   {
    "id": "pfc",
    "type": "pfc",
    "apres": "logique",
    "emoji": "✊",
    "nom": "Schere, Stein, Papier",
    "desc": "Spiel gegen das Handy",
    "vars": [
     "ich",
     "pc"
    ],
    "coups": [
     "Stein",
     "Papier",
     "Schere"
    ],
    "mots": [
     "Gewonnen",
     "Verloren",
     "Unentschieden"
    ],
    "consigne": "Das Spiel gibt ich (dein Zug) und pc (der des Handys): \"Stein\", \"Papier\" oder \"Schere\". Stein schlägt Schere, Papier schlägt Stein, Schere schlägt Papier. Gib Unentschieden, Gewonnen oder Verloren aus.",
    "depart": "if ich == pc:\n    print(\"Unentschieden\")\nelse:\n    print(\"Verloren\")",
    "solution": "if ich == pc:\n    print(\"Unentschieden\")\nelif (ich == \"Stein\" and pc == \"Schere\") or (ich == \"Papier\" and pc == \"Stein\") or (ich == \"Schere\" and pc == \"Papier\"):\n    print(\"Gewonnen\")\nelse:\n    print(\"Verloren\")"
   },
   {
    "id": "fusee",
    "type": "fusee",
    "apres": "range-avance",
    "emoji": "🚀",
    "nom": "Starte die Rakete",
    "desc": "Den Countdown programmierst du",
    "vars": [
     "n"
    ],
    "mots": [
     "Abheben!"
    ],
    "consigne": "Das Spiel gibt n. Gib den Countdown von n bis 1 aus (eine Zahl pro Zeile), dann Abheben!",
    "depart": "print(\"Abheben!\")",
    "solution": "for i in range(n, 0, -1):\n    print(i)\nprint(\"Abheben!\")"
   },
   {
    "id": "pendu",
    "type": "pendu",
    "apres": "listes-boucle",
    "emoji": "🔤",
    "nom": "Das Geheimwort",
    "desc": "Errate das Wort Buchstabe für Buchstabe",
    "vars": [
     "wort",
     "buchstaben"
    ],
    "liste": [
     "python",
     "schleife",
     "liste",
     "variable",
     "funktion",
     "katze"
    ],
    "consigne": "Das Spiel gibt wort (das gesuchte Wort) und buchstaben (die Liste der schon versuchten Buchstaben). Gib das Wort aus und ersetze jeden noch nicht gefundenen Buchstaben durch _ (Beispiel: p_t___).",
    "depart": "print(wort)",
    "solution": "anzeige = \"\"\nfor c in wort:\n    if c in buchstaben:\n        anzeige += c\n    else:\n        anzeige += \"_\"\nprint(anzeige)"
   }
  ]
 },
 "es": {
  "histoire": [
   {
    "titre": "El despertar",
    "avant": [
     [
      "tupi",
      "¿Dónde estoy? Todo está hecho de líneas de código…"
     ],
     [
      "glitch",
      "¡Je, je! Borré tus recuerdos, bucle pequeño. Aquí nada funciona sin Python."
     ],
     [
      "tupi",
      "Ayúdame a recuperar la voz: ¡hay que aprender print!"
     ]
    ],
    "apres": [
     [
      "tupi",
      "¡Vencí a la hucha! Sé contar y mostrar."
     ],
     [
      "glitch",
      "Disfrútalo… ¡he mezclado todos los textos!"
     ]
    ]
   },
   {
    "titre": "El bosque de palabras",
    "avant": [
     [
      "tupi",
      "¡Letras por todas partes, colgadas de los árboles!"
     ],
     [
      "glitch",
      "Suerte para ordenarlas. Mayúsculas, minúsculas, ¡todo revuelto!"
     ]
    ],
    "apres": [
     [
      "tupi",
      "¡Las palabras están ordenadas y mi credencial está lista!"
     ],
     [
      "glitch",
      "Grr. Pero en el cruce nunca sabrás qué camino tomar."
     ]
    ]
   },
   {
    "titre": "El cruce",
    "avant": [
     [
      "tupi",
      "Tres caminos… y ninguna señal."
     ],
     [
      "tupi",
      "¡Con if, elif y else elegiré el correcto!"
     ]
    ],
    "apres": [
     [
      "tupi",
      "¡El portero me dejó pasar!"
     ],
     [
      "glitch",
      "Nunca saldrás de mi bucle infinito, je, je, je…"
     ]
    ]
   },
   {
    "titre": "La espiral",
    "avant": [
     [
      "tupi",
      "Todo empieza una y otra vez… ¡estoy dando vueltas!"
     ],
     [
      "tupi",
      "for y while me ayudarán a contar las vueltas… y a parar."
     ]
    ],
    "apres": [
     [
      "tupi",
      "¡FizzBuzz está vencido, la espiral se ha roto!"
     ],
     [
      "glitch",
      "Mis listas de trampas te esperan en el puerto…"
     ]
    ]
   },
   {
    "titre": "El puerto de las listas",
    "avant": [
     [
      "tupi",
      "Cajas por todas partes, para ordenar y guardar."
     ],
     [
      "glitch",
      "Están todas desordenadas, ¡suerte!"
     ]
    ],
    "apres": [
     [
      "tupi",
      "¡La clasificación está hecha, los barcos pueden zarpar!"
     ],
     [
      "glitch",
      "Nunca encontrarás la llave de mi cofre…"
     ]
    ]
   },
   {
    "titre": "La biblioteca",
    "avant": [
     [
      "tupi",
      "Cada libro tiene una etiqueta… ¡es un diccionario gigante!"
     ],
     [
      "tupi",
      "Con las claves encontraré lo que busco."
     ]
    ],
    "apres": [
     [
      "tupi",
      "¡El inventario está completo! El cofre se abre."
     ],
     [
      "glitch",
      "Aún te faltan hechizos para ir más lejos…"
     ]
    ]
   },
   {
    "titre": "La torre de los hechizos",
    "avant": [
     [
      "tupi",
      "Aquí se escriben hechizos propios: ¡funciones!"
     ],
     [
      "tupi",
      "Un nombre, parámetros, un return… puedo reutilizarlo todo."
     ]
    ],
    "apres": [
     [
      "tupi",
      "¡La caja calcula sola, mis hechizos funcionan!"
     ],
     [
      "glitch",
      "¿Y si lo rompo todo? ¡Mis errores van a llover!"
     ]
    ]
   },
   {
    "titre": "La tormenta de bugs",
    "avant": [
     [
      "glitch",
      "¡Aquí está mi tormenta! ¡Errores por todas partes!"
     ],
     [
      "tupi",
      "Sin pánico: leo el mensaje, lo entiendo, y try me protege."
     ]
    ],
    "apres": [
     [
      "tupi",
      "El archivo dañado está reparado, la tormenta se calma."
     ],
     [
      "glitch",
      "Queda mi último reto… ¡el boletín completo!"
     ]
    ]
   },
   {
    "titre": "La vuelta a casa",
    "avant": [
     [
      "tupi",
      "¡Ahora lo recuerdo todo!"
     ],
     [
      "tupi",
      "Un último proyecto y vuelvo a casa."
     ]
    ],
    "apres": [
     [
      "glitch",
      "Vale, vale… has ganado. ¡Programas muy bien!"
     ],
     [
      "tupi",
      "Gracias por ayudarme. ¿Seguimos programando juntos?"
     ]
    ]
   }
  ],
  "jeux": [
   {
    "id": "score",
    "type": "score",
    "apres": "modifier-variable",
    "emoji": "🏀",
    "nom": "Marcador de baloncesto",
    "desc": "Calcula el marcador del partido",
    "vars": [
     "dos",
     "tres"
    ],
    "consigne": "El juego da dos (canastas de 2 puntos) y tres (canastas de 3 puntos). Calcula puntos y muéstralo con print.",
    "depart": "puntos = 0\nprint(puntos)",
    "solution": "puntos = dos * 2 + tres * 3\nprint(puntos)"
   },
   {
    "id": "devine",
    "type": "devine",
    "apres": "elif",
    "emoji": "🔢",
    "nom": "Adivina el número",
    "desc": "Encuentra el número secreto entre 1 y 50",
    "vars": [
     "secreto",
     "intento"
    ],
    "mots": [
     "Más grande",
     "Más pequeño",
     "¡Bravo!"
    ],
    "consigne": "El juego da secreto e intento (tu número). Muestra Más grande si intento es demasiado pequeño, Más pequeño si es demasiado grande, y ¡Bravo! si aciertas.",
    "depart": "if intento == secreto:\n    print(\"¡Bravo!\")",
    "solution": "if intento < secreto:\n    print(\"Más grande\")\nelif intento > secreto:\n    print(\"Más pequeño\")\nelse:\n    print(\"¡Bravo!\")"
   },
   {
    "id": "pfc",
    "type": "pfc",
    "apres": "logique",
    "emoji": "✊",
    "nom": "Piedra, papel, tijera",
    "desc": "Juega contra el móvil",
    "vars": [
     "yo",
     "pc"
    ],
    "coups": [
     "piedra",
     "papel",
     "tijera"
    ],
    "mots": [
     "Ganado",
     "Perdido",
     "Empate"
    ],
    "consigne": "El juego da yo (tu jugada) y pc (la del móvil): \"piedra\", \"papel\" o \"tijera\". La piedra gana a la tijera, el papel a la piedra, la tijera al papel. Muestra Empate, Ganado o Perdido.",
    "depart": "if yo == pc:\n    print(\"Empate\")\nelse:\n    print(\"Perdido\")",
    "solution": "if yo == pc:\n    print(\"Empate\")\nelif (yo == \"piedra\" and pc == \"tijera\") or (yo == \"papel\" and pc == \"piedra\") or (yo == \"tijera\" and pc == \"papel\"):\n    print(\"Ganado\")\nelse:\n    print(\"Perdido\")"
   },
   {
    "id": "fusee",
    "type": "fusee",
    "apres": "range-avance",
    "emoji": "🚀",
    "nom": "Lanza el cohete",
    "desc": "La cuenta atrás la programas tú",
    "vars": [
     "n"
    ],
    "mots": [
     "¡Despegue!"
    ],
    "consigne": "El juego da n. Muestra la cuenta atrás de n hasta 1 (un número por línea) y luego ¡Despegue!",
    "depart": "print(\"¡Despegue!\")",
    "solution": "for i in range(n, 0, -1):\n    print(i)\nprint(\"¡Despegue!\")"
   },
   {
    "id": "pendu",
    "type": "pendu",
    "apres": "listes-boucle",
    "emoji": "🔤",
    "nom": "La palabra misteriosa",
    "desc": "Adivina la palabra letra a letra",
    "vars": [
     "palabra",
     "letras"
    ],
    "liste": [
     "python",
     "bucle",
     "lista",
     "variable",
     "funcion",
     "tortuga"
    ],
    "consigne": "El juego da palabra (la palabra que adivinar) y letras (la lista de letras ya probadas). Muestra la palabra cambiando cada letra aún no encontrada por _ (ejemplo: p_t___).",
    "depart": "print(palabra)",
    "solution": "muestra = \"\"\nfor c in palabra:\n    if c in letras:\n        muestra += c\n    else:\n        muestra += \"_\"\nprint(muestra)"
   }
  ]
 }
};
