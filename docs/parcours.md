# Parcours : Pousse dehors

> **Fichier 4 sur 7 · les étapes et le ton, avant le code.**
> **À quoi il sert :** écrire le parcours avant les écrans. Quand il est clair, le build va vite.
> **Quand le remplir :** après `PRODUCT.md` et `DESIGN.md`, avant la première ligne de code.
> **Comment :** tu racontes, ton agent t'interviewe puis rédige. Ensuite, fais-le challenger : « Tu es [persona], sur [appareil], [contexte]. Relis chaque étape. Où est-ce que tu décroches ? »
> **Quand le mettre à jour :** quand une étape change de but, de ce qu'elle demande ou de ce qu'elle renvoie. Dans le code, une seule source décrit les étapes : note dans `AGENTS.md` quel fichier fait foi.

## La promesse d'écran

**Les sorties pour tes enfants, aujourd'hui, autour de toi.**

## Les règles du jeu

- **Zéro question avant la liste.** On arrive, on voit des sorties. Tout le reste (âge, type, jour, lieu) s'affine après, si on en a envie.
- **Les faits d'abord.** Sur chaque sortie : quand, où et à quelle distance, pour quel âge, combien. Le reste est sur le site de l'organisateur.
- **Ce qu'on ne sait pas, on l'écrit.** « Âge non précisé », « Prix non précisé ». On ne devine jamais, et le lien vers la source est toujours là.
- **Un tap pour changer.** Le jour, l'âge et le type se changent en un geste, sans quitter la liste.
- **Rien de mis en avant sans raison.** L'ordre suit la date, la distance et l'âge. Aucune sortie sponsorisée.

## Vue d'ensemble

```
① On fait quoi aujourd'hui ?  →  ② Pour mes enfants  →  ③ Celle-là a l'air chouette, on y va
```

Le parcours tient sur trois onglets, en bas de l'écran (DEC-30) : Sorties (la liste, avec la carte repliée), Carte (la carte dépliée, où l'on change aussi l'âge et le type) et Favoris. On n'est jamais « perdu » : les onglets ramènent à la liste avec les mêmes filtres. À chaque nouvelle visite, on repart sans filtre.

## ① On fait quoi aujourd'hui ?

- **But :** voir tout de suite ce qui existe aujourd'hui autour de soi, sans rien remplir.
- **On demande :** rien. Le navigateur propose la géolocalisation ; si le parent refuse ou si elle échoue, on centre sur Nantes. Le lieu n'est plus affiché (DEC-31) : il reviendra dans les filtres. Changer de lieu n'est pas dans la V1 (DEC-18).
- **On renvoie :** la carte repliée en haut, la liste dessous, les sorties du jour. Toucher la carte (ou l'onglet Carte) la déplie : chaque point ouvre la sortie, avec le même résumé et les mêmes actions que dans la liste. Celles qui ont déjà commencé restent, avec leur horaire de fin (« Jusqu'à 17 h ») ; celles qui sont terminées disparaissent. Une sortie qui commence à 20 h ou plus n'apparaît jamais. Chaque sortie montre l'horaire, la distance, l'âge conseillé, le type, et les étiquettes « Gratuit » ou « Réservation nécessaire ».
- **Mots bannis :** « géolocalisation », « événement », « programmation », « jeune public ».
- **Sortie :** une sortie attire l'œil (→ ③), ou le parent veut affiner (→ ②).

## ② Pour mes enfants

- **But :** ne garder que ce qui convient à ses enfants, ce jour-là, à cet endroit.
- **On demande :** au choix, aucun n'est obligatoire :
  - **le jour**, en pilules : « Aujourd'hui · Demain · Après-demain ». Trois jours distincts, un tap chacun ;
  - **les âges des enfants**, un ou plusieurs (par exemple 3 ans et 6 ans) ;
  - **le type d'activité**, en 5 pilules : « Spectacles · Ateliers et jeux · Histoires · Expos et visites · Fêtes et marchés ». La correspondance avec les types des sources est dans [`docs/spike-donnees.md`](spike-donnees.md) ;
- **On renvoie :** la liste et la carte mises à jour, sans changer d'écran. Avec plusieurs âges, on montre les sorties qui conviennent à **au moins un** enfant. Sur chaque sortie, une courte liste par âge dit pour qui elle va : « 6 ans ✓ · 3 ans ✗ » (une icône et l'âge écrit, jamais la couleur seule). Les sorties sans âge connu restent mélangées aux autres, avec l'étiquette « Âge non précisé ».
- **Mots bannis :** « critères », « tranche d'âge », « réinitialiser les filtres » (on dit « Tout voir »).
- **Si rien ne correspond :** « Rien trouvé pour ce jour avec ces filtres. » puis deux boutons : « Voir demain » et « Tout voir » (retire les filtres).
- **Sortie :** une sortie attire l'œil (→ ③).

## ③ Celle-là a l'air chouette, on y va

Il n'y a pas d'écran fiche (DEC-19) : tout se passe dans la liste.

- **But :** passer de « ça me plaît » à « c'est calé », sans quitter la liste.
- **On demande :** un tap sur l'action voulue, directement sur la sortie.
- **On renvoie :** quatre actions sur chaque sortie. Une seule est un bouton ; les trois autres sont des pictogrammes discrets, chacun avec un nom lisible par les lecteurs d'écran :
  - **« Voir »** (bouton, avec une mappemonde ; lu « Site de l'organisateur ») : pour réserver ou vérifier s'il reste de la place. Si la source n'a pas de site d'organisateur, le bouton mène, sous le même libellé, à « Voir sur l'agenda » et mène à la page de l'agenda de la métropole ; sans aucun lien, pas de bouton.
  - **« Y aller »** : ouvre l'itinéraire dans l'appli de plans du téléphone (lien universel Google Maps).
  - **« Partager »** : SMS, WhatsApp, etc. Le lien ouvre la liste sur le bon jour, la sortie encadrée.
  - **« Garder en favori »** : sans compte, enregistré sur l'appareil. Un second tap retire le favori. Un favori dont la date est passée disparaît tout seul.
- **Mots bannis :** « détails de l'événement », « informations pratiques », « bookmark », « se connecter ».
- **Sortie :** le parent part, ou continue à parcourir la liste.

## Mes favoris

Ce n'est pas une étape du parcours : c'est un écran à part, pour retrouver ce qu'on a mis de côté.

- **Accès :** l'onglet « Favoris » en bas de l'écran, avec le nombre de favoris.
- **On renvoie :** les sorties gardées (date, horaire, titre, ville). Un tap ramène à la liste sur le bon jour, la sortie encadrée.
- **On peut :** retirer un favori directement depuis cet écran.
- **Si c'est vide :** une phrase qui explique comment en ajouter depuis la liste.

## Ce qui n'est pas dans le parcours, volontairement

- Les comptes et la connexion : les favoris vivent sur l'appareil.
- Changer de lieu (« Ville ou code postal ») : sans géolocalisation, la liste reste centrée sur Nantes (DEC-18).
- La mémorisation des filtres d'une visite à l'autre.
- Les dates au-delà d'après-demain et le sélecteur de calendrier : la V1 vise la dernière minute.
- Les alertes (« préviens-moi quand… »).
- Une fiche détaillée par sortie, et « Ajouter à mon agenda » (DEC-19).
- La réservation dans l'appli : on renvoie vers l'organisateur.
- Les avis et les notes.

## À tester avec de vrais utilisateurs

- **Le refus de géolocalisation :** combien refusent, et ceux qui refusent trouvent-ils la liste « Autour de Nantes » utile, ou réclament-ils de changer de lieu ? À observer pendant le test du prototype (H3).
- **« Après-demain » :** est-ce clair, ou faut-il le nom du jour (« Dimanche 6 ») ? À tester sur le prototype.
- **La fratrie :** la liste « 6 ans ✓ · 3 ans ✗ » est-elle comprise d'un coup d'œil ?
- **Les pictogrammes de la liste :** itinéraire, partage et favori sont-ils reconnus sans libellé ?
- **La carte sur téléphone :** laisse-t-elle assez de place à la liste ?
- **Les favoris locaux :** quelqu'un est-il surpris de ne pas les retrouver sur un autre appareil ?

## Lexique

Référence interne : l'utilisateur ne voit jamais ce tableau en bloc, chaque traduction apparaît là où le mot tombe.

| Jargon | Ce qu'on dit à la place |
|---|---|
| événement, animation | une sortie |
| jeune public | pour les enfants |
| tout public | pour toute la famille |
| sur inscription | réservation nécessaire |
| entrée libre | gratuit `[à vérifier : sans réservation, selon la source]` |
| géolocalisation | autour de toi |
| exporter (.ics) | ajouter à mon agenda |
