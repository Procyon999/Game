# Flacons : suivi du projet

Dernière mise à jour : 22 décembre 2026

## En bref

Jeu de tri de couleurs dans des flacons, pour des enfants d'environ 10 ans, jouable sur smartphone.
C'est un jeu web installable (PWA) en HTML, CSS et JavaScript simples : ni framework, ni compilation, ni serveur, ni coût.

- **Jeu en ligne :** https://procyon999.github.io/Game/Flacons/ (respecter les majuscules)
- **Dépôt public :** https://github.com/Procyon999/Game, branche `main`
- **État :** version 1 en ligne et jouable

## Ce qui est fait

- **Partie libre :** Facile (4 couleurs), Moyen (6), Difficile (8), Expert (10), avec l'option « couches mystère ». Énigmes générées au hasard, avec solution garantie.
- **Quête :** 6 chapitres de 5 niveaux, une histoire, des décors qui se recolorent, 1 à 3 étoiles par niveau, 8 rangs.
- **Aides :** annulation illimitée, 3 indices, 1 flacon supplémentaire.
- **Réglages :** sons, symboles sur les couleurs, effacement de la progression.
- **Sauvegarde** de la progression et de la partie en cours, et jeu hors connexion.

## Organisation

Le dépôt `Game` peut accueillir plusieurs jeux : un dossier autonome par jeu. Tout ce qui concerne Flacons est ici :

| Emplacement (dans `Flacons/`) | Contenu |
|---|---|
| `index.html` | Page du jeu. Ne pas déplacer : l'adresse en ligne en dépend |
| `js/story.js` | Textes, niveaux, étoiles requises par chapitre, rangs, décors, Luma |
| `js/logic.js` | Règles, générateur d'énigmes, solveur, calcul des étoiles |
| `js/game.js` | Écrans, dessin et animation des flacons, sons, sauvegarde |
| `css/style.css` | Apparence |
| `fonts/`, `icons/` | Police et icônes |
| `manifest.webmanifest` | Nom et icônes de l'application installée |
| `sw.js` | Fonctionnement hors connexion. Ne pas déplacer |
| `tests/` | Tests automatiques (ne font pas partie du jeu) |
| `SUIVI.md` | Ce document |

Réglages courants :

- **Difficulté d'un niveau :** `levels` dans `story.js`. `c` = nombre de couleurs (10 au maximum), `m: 1` = couches mystère.
- **Étoiles pour ouvrir un chapitre :** `gate` dans `story.js`.
- **Difficultés de la partie libre :** `DIFFS` dans `game.js`.
- **Sévérité des étoiles :** `limits` dans `logic.js`.

## Tester et publier

Essayer sur PC : ouvrir `index.html` dans un navigateur.

Tests automatiques (Node.js et Google Chrome nécessaires, environ 30 s) :

Depuis le dossier `Flacons` :

```
cd tests
npm install --no-save puppeteer-core
npm test
```

Ils jouent les niveaux 6 à 30 et vérifient l'annulation, les aides, plusieurs tailles d'écran et le mode hors connexion. Les captures vont dans `tests/captures`.

Publier : faire un commit, puis un push sur `main`. GitHub Pages met le site à jour en une à deux minutes. Fermer puis rouvrir le jeu sur le téléphone, avec une connexion, pour avoir la nouvelle version.

## À savoir avant de modifier

- **Ne pas changer sans raison** la clé `flacons.v1` (`game.js`) : la progression des enfants serait perdue.
- **Énigmes de la quête :** elles sont toujours les mêmes, car leur graine dépend du chapitre et du niveau. Modifier le générateur ou `c` change les énigmes, pas les étoiles déjà gagnées.
- **Nombre de niveaux :** « 5 par chapitre » et « 90 étoiles » sont écrits en dur à plusieurs endroits de `game.js`.
- **Nouveau fichier du jeu :** l'ajouter à la liste `FILES` de `sw.js`, sinon il manquera hors connexion.
- **Autres jeux du dépôt :** ils partagent le même espace de stockage dans le navigateur. Donner à chacun sa propre clé de sauvegarde et son propre nom de cache (ici `flacons.v1` et `flacons-…`).
- **Étoiles :** le seuil vient d'une bonne solution trouvée par le solveur, pas forcément la plus courte.
- **Progression :** elle reste sur chaque appareil. Rien n'est partagé entre téléphones, et effacer les données du navigateur l'efface aussi.
- **Dépôt public :** ne jamais y mettre de prénom, de photo ou d'information personnelle.

## Reste à vérifier

- [ ] Les sons, jamais écoutés pendant le développement
- [ ] L'affichage et la fluidité sur iPhone (tests faits seulement dans Chrome sur PC)
- [ ] La difficulté avec les enfants : trop facile, trop dure, chapitres bloqués par manque d'étoiles ?

## Idées pour la suite

Rien n'est décidé, à choisir selon les retours des enfants.

- [ ] Plusieurs profils sur un même appareil
- [ ] Un défi du jour, identique pour tous
- [ ] Des flacons ou décors à débloquer avec les étoiles
- [ ] De nouveaux chapitres
- [ ] Une musique d'ambiance
