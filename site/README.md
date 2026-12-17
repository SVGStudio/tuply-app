# Site de présentation de Tuply

Site d'une page qui présente l'application Tuply (apprendre Python en français, sur mobile).
HTML et CSS simples, sans outil de compilation.

## Changer le nom de l'application

Le nom est défini à un seul endroit : `config.js`, ligne `NOM: "Tuply"`.
Il est repris automatiquement dans tout le site.

## Voir le site en local

Ouvrir `index.html` dans un navigateur suffit.

## Fichiers

| Fichier | Rôle |
| --- | --- |
| `index.html` | Le contenu de la page |
| `styles.css` | Couleurs, polices et mise en page (d'après les maquettes) |
| `config.js` | Le nom de l'application |
| `site.js` | Applique le nom partout |
| `assets/img/` | Logo et captures d'écran de l'application |
| `assets/fonts/` | Polices Inter, Space Grotesk et JetBrains Mono (licence OFL, fichiers inclus) |

## Traductions (anglais, allemand, espagnol)

Les pages françaises (`index.html`, `devlog.html`, pages légales) sont la source.
Les versions traduites sont dans `en/`, `de/` et `es/`. Elles sont générées par `tools/traduire_site.py`
à partir des traductions rangées dans `i18n/en.json`, `i18n/de.json` et `i18n/es.json`.

Après une modification d'une page française :

1. `python3 tools/traduire_site.py --extraire` liste les textes sans traduction.
2. Ajouter leurs traductions dans les trois fichiers JSON (texte français → traduction).
3. `python3 tools/traduire_site.py` régénère les pages traduites et `sitemap.xml` (avec les liens hreflang).

La publication (GitHub Actions) relance aussi la génération : un texte pas encore traduit apparaît en français
dans les versions traduites, sans casser la page.
