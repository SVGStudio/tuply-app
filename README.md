<p align="center"><img src="docs/icone.png" width="96" alt="Icône de Tuply"></p>

<h1 align="center">Tuply</h1>

<p align="center"><b>Apprends Python en codant, cinq minutes par jour.</b><br>
Une application mobile en français, anglais, allemand et espagnol, avec Tupi, la mascotte qui t'accompagne.</p>

<p align="center">
  <img src="docs/accueil.png" width="200" alt="Écran d'accueil avec Tupi">
  <img src="docs/parcours.png" width="200" alt="Parcours et objectif du jour">
  <img src="docs/exercice.png" width="200" alt="Exercice de code corrigé">
  <img src="docs/fin-de-lecon.png" width="200" alt="Fin de leçon">
</p>

**Site :** https://svgstudio.github.io/tuply-app/ · **Appli web :** https://svgstudio.github.io/tuply-app/app/

## L'application

Tuply apprend Python par la pratique. Chaque leçon est courte : une explication, un exemple qui s'exécute, puis des exercices où l'on écrit du vrai code. La correction est immédiate et en français, avec des indices quand on bloque.

Python tourne **directement dans le téléphone** (Pyodide), sans serveur et même sans connexion.

### Ce qu'on y trouve

- **Un parcours complet, pas à pas** : 9 modules, 49 leçons découpées en étapes avec quiz, 147 exercices (code, QCM, textes à trous, lignes à remettre dans l'ordre), 58 défis, des « Bases de Python » jusqu'à un mini-projet final.
- **Un éditeur de code** pensé pour le téléphone : coloration, numéros de ligne, indentation automatique, touches rapides (`Tab`, `:`, `(`, `"`…).
- **Des messages d'erreur expliqués** simplement (par exemple « As-tu oublié le return ? »).
- **Des défis chaque jour** : « prédis le résultat » et « corrige le bug », plus des révisions espacées des exercices ratés.
- **La série** : un écran dédié avec calendrier, des gels qui sauvent un jour manqué et des paliers récompensés en XP.
- **Un objectif du jour** en XP, des badges, des effets sonores et des confettis en fin de leçon.
- **Un terrain de jeu** pour écrire et lancer librement son propre code Python.
- **Des widgets Android** pour l'écran d'accueil : la série, la semaine et l'objectif du jour.
- **Un rappel quotidien** par notification, à l'heure choisie.
- **Un compte facultatif** (e-mail) pour sauvegarder sa progression en ligne et la retrouver sur un autre téléphone. Données hébergées dans l'Union européenne, compte supprimable depuis l'app.
- **Tuply Plus** : une maquette de l'offre payante (aucun paiement n'est branché), avec un mode aperçu pour tester ses fonctions.

<p align="center">
  <img src="docs/serie.png" width="200" alt="Écran Série">
  <img src="docs/tuply-plus.png" width="200" alt="Maquette Tuply Plus">
</p>

### Tupi, la mascotte

Tupi est un petit python violet à pois citron, enroulé comme le logo de Tuply : sa tête est le point du logo. Il change d'humeur selon ce qui se passe (content, joie, oups, dort, wow) et se dessine en SVG dans `www/mascotte.js`.

## Technique

- **Interface** : HTML, CSS et JavaScript, sans framework (`www/`).
- **Application mobile** : [Capacitor](https://capacitorjs.com/) (Android ; iOS possible avec un Mac).
- **Python** : [Pyodide](https://pyodide.org/) 314.0.8, lancé dans un *worker* pour pouvoir arrêter une boucle infinie.
- **Comptes et synchro** : [Supabase](https://supabase.com/) (facultatif), schéma dans `supabase/schema.sql`.
- **Widgets** : code Android natif dans `android/app/src/main/java/fr/loopa/app/`.

## Lancer le projet

Prérequis : Node.js 20 ou plus, et Android Studio avec le SDK Android.

```bash
npm install
npx cap sync android
npx cap open android
```

Dans Android Studio, lance l'app avec ▶ ou crée un APK avec **Build > Build Bundle(s) / APK(s) > Build APK(s)**.

Aperçu rapide dans un navigateur : `npx serve www`, puis ouvre l'adresse affichée. Il faut passer par un petit serveur : ouvrir `index.html` en double-cliquant ne permet pas de lancer Python.

Après chaque modification de `www/`, relance `npx cap sync android` avant de recompiler.

### Activer les comptes (facultatif)

1. Crée un projet Supabase (région Europe) et exécute `supabase/schema.sql` dans l'éditeur SQL.
2. Mets l'URL du projet et la clé publique (*anon* ou *publishable*) dans `www/config.js`.
3. Ne mets **jamais** la clé `service_role` ou `secret` dans l'application.

Sans configuration, l'app fonctionne entièrement en mode invité.

## Organisation des fichiers

| Fichier | Rôle |
| --- | --- |
| `www/content/bases-python.js` | Mode d'emploi du format des leçons (étapes, quiz, exercices code, qcm, trous, ordre). |
| `www/content/m1-…js` à `m9-…js` | Un fichier par module : leçons pas à pas, exercices et défis. |
| `www/content/avances.js` | Les modules avancés Tuply Plus. |
| `www/content/parcours.js` | Assemble le parcours et la liste des défis. |
| `www/index.html` | Les écrans de l'application. |
| `www/styles.css` | Couleurs, polices et mises en page. |
| `www/app.js` | La logique : navigation, progression, série, XP, badges, défis, révisions, rappel, éditeur, correction. |
| `www/compte.js` | Comptes et sauvegarde en ligne (Supabase). |
| `www/mascotte.js` | Tupi, la mascotte. |
| `www/sons.js` | Les effets sonores, générés par l'app (aucun fichier audio). |
| `www/python-worker.js` | Exécution de Python à part de l'interface. |
| `www/pyodide/` | Python pour le navigateur (Pyodide). |
| `android/` | Le projet Android (Capacitor), avec les widgets et l'icône. |
| `supabase/schema.sql` | La base de données des comptes. |
| `site/` | Le site de présentation et le devlog. |
| `site/app-config.js` | La configuration Supabase de l'appli web (clé publique seulement). |
| `.github/workflows/pages.yml` | Publie `site/` et l'appli web (`www/` dans `app/`) sur GitHub Pages à chaque push. |

## Licences

Les polices (Inter, Space Grotesk, JetBrains Mono) sont sous licence libre OFL, et la bibliothèque Supabase JS sous licence MIT. Leurs fichiers de licence sont inclus.
