---
name: "Pousse dehors"
description: "Un programme de saison en vert jardin : sobre, aéré, où le contenu des sorties donne envie."
---

# Design System: Pousse dehors

> **Fichier 3 sur 7 · couleurs, polices, composants.**
> **À quoi il sert :** dire à l'IA à quoi ressemble ton produit, pour qu'elle arrête de produire le design par défaut que tout le monde reconnaît (la police Inter partout, des dégradés violets). Briefe ton IA comme tu briefes un designer.
> **Quand le remplir :** après `PRODUCT.md`. Une première version avant le code pour l'intention, complétée par les vraies valeurs une fois le premier écran construit.
> **Comment :** en interview (voir `DEMARRER.md`), ou avec impeccable : `/impeccable document` propose une direction avant le code, puis relève les vraies valeurs dans le code. Les titres suivent le format DESIGN.md, que lisent impeccable et d'autres outils de design.
> **Quand le mettre à jour :** à chaque changement de couleur, de police ou de composant, dans la même session.

## Overview

**Creative North Star : « Le programme de saison »**

Comme le programme imprimé d'un musée ou d'une médiathèque : beaucoup de blanc, une typographie soignée, et chaque sortie posée comme un rendez-vous. C'est plat et aéré. Le ton reste sobre, et l'envie vient du contenu (le titre de la sortie, son image quand elle existe) plutôt que de la décoration. La distance structure l'écran : une carte en haut, la liste dessous.

**Ce qu'on rejette :** l'agenda culturel touffu, le site de mairie, le site pub ou sponsorisé (voir [`PRODUCT.md`](PRODUCT.md)), et la palette encre + vermillon sur blanc cassé, jugée trop proche des couleurs de Claude.

## Colors

Du vert jardin profond sur blanc pur, relevé d'une touche de rose bonbon. Une couleur, un rôle :

- **Action** (#0F4C3A, vert jardin) : boutons principaux, liens, sortie sélectionnée.
- **Structure** (#0F4C3A, vert jardin) : bandeaux pleins (en-tête, zone de filtres), avec du texte blanc dessus.
- **Accent** (#FF8FB8, rose bonbon, texte #2A0D18 dessus) : rare, donc remarqué. Il sert pour l'étiquette « Gratuit » et quelques marqueurs.
- **Fonds** (#FFFFFF) : la page et les fiches.
- **Texte** (#0F2A22 pour le principal ; #4A5F57 pour le secondaire : lieu, distance, description, compteurs).
- **Filet** (#D5E2DC) : le contour des fiches.

Contrastes calculés (WCAG) : texte secondaire sur blanc 6,8:1, blanc sur vert jardin 9,9:1, texte #2A0D18 sur rose 8,4:1. Tous au-dessus du seuil AA (4,5:1). Une information n'est jamais portée par la couleur seule : « Gratuit » et « Réservation nécessaire » sont toujours écrits.

## Typography

- **Titres :** Bricolage Grotesque, graisse 800 (une grotesque qui a du caractère, avec un léger côté affiche).
- **Texte :** Atkinson Hyperlegible (conçue pour la lisibilité).

Le titre a du caractère, le texte reste lisible d'une main, sur téléphone, avec les enfants autour. Les deux viennent de Google Fonts.

## Layout

Mobile d'abord, et web responsive : le téléphone le jour même, l'ordinateur la veille. Carte + liste : la carte en haut, la liste des sorties dessous, triée selon la date, la distance et l'âge. Sur téléphone, la carte ne doit pas manger la liste : on garde au moins deux ou trois sorties visibles sans défiler (par exemple une carte réduite qu'on déplie d'un tap, `[à vérifier sur le premier écran]`). Sur chaque sortie, on voit d'un coup d'œil quand, où (à quelle distance), pour quel âge et à quel prix. Le reste est dans la fiche.

## Elevation & Depth

Plat. Les fiches blanches se détachent du fond par un filet fin ou en se posant sur un bandeau vert, jamais avec une grosse ombre.

## Shapes

Des coins arrondis doux (environ 14 px pour les fiches) et des pilules pour les boutons et les étiquettes (âge, type, gratuit).

## Components

Construits sur le premier écran (`src/`). Le focus clavier est toujours un contour rose de 3 px, décalé de 2 px.

- **En-tête** (`App.svelte`) : bandeau vert jardin, la promesse en Bricolage 800, le lieu (« Autour de toi » ou « Autour de Nantes »), puis les pilules de jour.
- **Pilule de jour** : 44 px de haut, contour blanc sur le bandeau ; choisie, fond blanc et texte vert.
- **Résumé de sortie** (`SortieResume.svelte`) : fond blanc, filet #D5E2DC, coins de 14 px ; une sortie touchée sur la carte prend un contour vert de 2 px. En tête : l'horaire en vert gras à gauche, la distance et la ville à droite. Puis le titre, les étiquettes, deux lignes de description, et en bas la rangée d'actions : le bouton à gauche, trois pictogrammes discrets à droite (itinéraire, partage, cœur ; 44 px, sans contour, verts). Le cœur se remplit de rose quand la sortie est en favori. Les sources sont citées en bas de la liste, en petit.
- **Étiquette** : pilule à contour vert ; « Gratuit » en rose plein ; « Complet » en vert foncé plein, texte blanc.
- **Bouton principal** : pilule vert jardin, texte blanc, au moins 44 px de haut.
- **Carte** (`Carte.svelte`) : environ un tiers de l'écran (180 à 360 px), coins de 14 px, des ronds verts cerclés de blanc pour les sorties. Toucher un rond fait défiler jusqu'à la sortie.

- **Puce de filtre** (âges de 3 à 9 ans, 5 types) : sur fond blanc, sous l'en-tête ; pilule à contour vert de 2 px, 44 px de haut ; choisie, fond vert et texte blanc. Une rangée par filtre, qui défile à l'horizontale.
- **Étiquette « À revoir »** (vue de la gérante seule, DEC-28) : une étiquette comme les autres, filet en pointillés et texte gras, sans couleur nouvelle ; le motif suit en petit.
- **Pour qui** : avec au moins deux âges choisis, une ligne « 6 ans ✓ · 3 ans ✗ » sous les étiquettes, avec des icônes dessinées (pas d'emoji). Oui : vert et gras ; non : gris, normal. L'âge est toujours écrit.
- **Rien trouvé** : la phrase, puis « Voir demain » (bouton plein) et « Tout voir » (bouton à contour).

- **Lien « Mes favoris »** : en haut à droite de l'en-tête, blanc et gras, avec le nombre de favoris entre parenthèses.
- **Mes favoris** (`MesFavoris.svelte`) : une liste de sorties (date, horaire, titre, ville), chacune avec un cœur rose plein qui la retire.

Première intention, testée sur une maquette :
- **Fiche de sortie :** date et horaires en tête, avec la distance ; le titre en Bricolage ; les étiquettes (âge, type, gratuit) ; deux lignes de description ; un bouton « Voir la fiche ».
- **Bouton principal :** une pilule vert jardin avec le texte en blanc, d'au moins 44 px de haut.

## Logo (DEC-33)

- **Symbole :** « la pousse dehors » : une pousse blanche à deux feuilles sur un sol en arc, un soleil rose à rayons, sur une tuile vert jardin (coins de 8 sur 32). Sur fond blanc, la pousse et le sol passent en vert jardin.
- **Fichiers :** `public/logo.svg` (tuile, détaillée), `public/logo-symbole.svg` (sur blanc), `public/favicon.svg` (sans rayons ni nervures), `public/apple-touch-icon.png` (180 px, carré plein : iOS arrondit lui-même).
- **Avec le nom :** le symbole à gauche, le nom en Bricolage Grotesque 800, vert jardin sur blanc ou blanc sur vert.

## Refonte DEC-30 (2026-12-05)

Ce qui remplace ou complète les composants ci-dessus :

- **En-tête :** vert plein et compact (DEC-31) : le titre « On fait quoi aujourd'hui ? » sur une seule ligne (Bricolage 800, jusqu'à 28 px, réduit sur petit écran), le picto de connexion à droite, puis le choix du jour **segmenté** (fond blanc translucide, jour choisi en blanc plein).
- **Filtres :** un titre « Filtres » (petit, gras, gris #4A5F57) puis deux boutons pilule « Âge » et « Type » sur une ligne (chevron, plein vert quand un choix est fait, avec son résumé ; des âges qui se suivent en fourchette « 3-6 ans », au-delà de 3 âges épars « 4 choisis » avec la liste en infobulle ; la ligne passe à la ligne si elle déborde) ; chacun déplie ses pastilles dessous, un seul groupe ouvert à la fois.
- **Connexion :** déconnectée, un picto silhouette rond (44 px, blanc translucide) en haut à droite de l'en-tête mène au formulaire.
- **Feuille :** le contenu est posé sur une feuille blanche aux coins de 28 px, qui remonte de 28 px sur l'en-tête.
- **Résumé de sortie :** coins de 22 px ; en tête l'horaire (vert, gras) à gauche et la distance à droite, sur une ligne ; pas de tuile (DEC-31). Bouton principal « Voir » + mappemonde. Sur la carte dépliée, sans description.
- **Barre d'onglets :** pilule #0F2A22 flottante en bas (64 px), icône au-dessus du libellé ; onglet actif sur fond blanc. Compteurs : rose plein pour les favoris, pointillés pour « à revoir ».
- **Carte dépliée :** plein écran ; points ronds vert jardin cerclés de blanc (24 px) ; le point de la sortie touchée grossit (34 px) et passe en rose (DEC-31). Le résumé choisi flotte en bas, au-dessus des onglets. En haut, pas de bouton pour revenir (l'onglet Sorties du bas le fait) : les jours, puis à leur droite un bouton rond de 44 px avec seulement un picto (trois traits) : il déplie dessous les mêmes filtres Âge et Type que la liste (même état partagé), sans le titre « Filtres », avec une ombre. Ouvert, il passe en plein vert ; un point vert cerclé de blanc dans son coin signale qu'un filtre est appliqué.
- **Panneau de correction :** remonte du bas (coins 28 px), fond assombri ; âges en pastilles qu'on fait défiler.

## Do's and Don'ts

Les « Don't » de départ sont les marqueurs du design fait par une IA : garde-les, sauf raison précise.

### Do:
- **Do** mettre les faits en premier sur chaque sortie : quand, où, pour quel âge, combien.
- **Do** réserver le rose aux étiquettes et aux marqueurs, en petites touches.
- **Do** doubler toute information de couleur d'une icône, d'un libellé ou d'une forme.

### Don't:
- **Don't** utiliser Inter, ou la police système, partout.
- **Don't** mettre des dégradés violet-bleu, du texte en dégradé ou des effets de verre décoratifs.
- **Don't** empiler des cartes dans des cartes, ni poser un petit titre en capitales au-dessus de chaque section.
- **Don't** remplacer les icônes de l'interface par des emojis.
- **Don't** revenir à l'encre + vermillon sur blanc cassé.
- **Don't** mettre en avant une sortie sans dire pourquoi (aucun encart sponsorisé).
