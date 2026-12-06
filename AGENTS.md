# AGENTS.md : Pousse dehors

> **Fichier 5 sur 7 · la carte.**
> **À quoi il sert :** c'est le seul fichier que tous les agents lisent à chaque session (Codex directement, Claude Code par `CLAUDE.md`, Gemini CLI par `GEMINI.md`). Il dit ce qui est toujours vrai et où trouver le reste.
> **Quand le remplir :** en deux temps. Après les fichiers 1 à 4 pour le produit et les conventions ; après le premier code pour la stack et les commandes.
> **Comment :** ton agent le rédige à partir des autres fichiers. Après le premier code, `/init` peut compléter la stack ; coupe ensuite.
> **Quand le mettre à jour :** quand une convention change, quand un fichier change de rôle. Garde-le sous 200 lignes : au-delà, les consignes sont moins bien suivies.

## Le produit

Un site web, mobile d'abord, qui montre en un seul endroit les sorties adaptées aux enfants de 3 à 9 ans autour de Nantes (jusqu'à 1 h de voiture), filtrables par jour, âge, type et lieu. La promesse : passer de « on fait quoi aujourd'hui ? » à « j'ai choisi une sortie » en 2 minutes. Le détail vit dans [`docs/discovery.md`](docs/discovery.md).

- **Ce que ce n'est pas :** ni un agenda culturel généraliste (rien de réservé aux adultes), ni une plateforme de réservation (on renvoie vers l'organisateur), ni un espace pour les organisateurs. Aucune sortie sponsorisée ou mise en avant payée.
- **La voix :** tutoiement partout, sobre, les faits d'abord (quand, où, pour quel âge, combien). Le détail vit dans [`PRODUCT.md`](PRODUCT.md).

## Carte de la connaissance

| Tu cherches… | Va dans… | Statut |
|---|---|---|
| Le problème, la cible, les hypothèses, la métrique | [`docs/discovery.md`](docs/discovery.md) | vivant, change rarement |
| Pour qui, la personnalité, la voix | [`PRODUCT.md`](PRODUCT.md) | vivant |
| Couleurs, polices, composants | [`DESIGN.md`](DESIGN.md) | vivant |
| Les étapes du parcours, les écrans, le lexique | [`docs/parcours.md`](docs/parcours.md) | vivant |
| Les sources de données des sorties, leurs champs, leur volume | [`docs/spike-donnees.md`](docs/spike-donnees.md) | vivant, à chaque source ajoutée |
| Quoi faire ensuite (le seul backlog) | [`docs/now.md`](docs/now.md) | vivant, revu chaque semaine |
| Les lieux à surveiller chaque semaine et la consigne de l'agent | [`docs/veille.md`](docs/veille.md) | vivant, quand un lieu entre ou sort |
| Ce qui est tranché, et pourquoi (DEC-xx) | [`docs/decisions.md`](docs/decisions.md) | vivant, ajout seul |

**Un fait, une seule maison.** Ailleurs, mets un lien. Quand tu apprends quelque chose de durable (une décision, un piège, une priorité), écris-le dans le bon fichier du dépôt : c'est la seule mémoire que tous les agents partagent.

## Stack et commandes

Site statique, sans serveur ; les sorties vivent dans une base Supabase (DEC-16, DEC-26) :
- **Données :** un script TypeScript, lancé chaque nuit vers 3 h par GitHub Actions, lit l'agenda de Nantes Métropole et la base régionale, applique les règles (3-9 ans, avant 20 h, catégories, 5 pilules), produit `sorties.json` et range les sorties dans la base (avec le secret `SUPABASE_SECRET_KEY`). Les sources sont décrites dans [`docs/spike-donnees.md`](docs/spike-donnees.md).
- **Site :** Vite + Svelte en TypeScript ; lit la base Supabase ; carte Leaflet + OpenStreetMap ; favoris en stockage local. La gérante se connecte (« Gérer les sorties ») pour corriger l'âge, masquer une sortie et envoyer des captures de sorties (DEC-28).
- **Hébergement :** Cloudflare Pages, projet `pousse-dehors`, site ouvert et non référencé (DEC-35, remplace la partie accès de DEC-29). L'ancienne adresse `kids-planner-3xa.pages.dev` redirige vers la nouvelle. `.github/workflows/site.yml` vérifie, récupère les sorties, construit et publie à chaque push sur `main` et chaque nuit vers 3 h. **Mesure :** GoatCounter, plus tard.

Node.js 24 ou plus.

```bash
npm install          # installer les dépendances
npm run sorties      # récupérer les sorties dans public/sorties.json (non versionné) ; avec SUPABASE_SECRET_KEY dans .env, aussi dans la base
npm run dev          # lancer le site en local (http://localhost:5173) ; il lit la base
npm run build        # construire le site dans dist/
npm run check        # vérifier : types (svelte-check) et tests
```

**La vérification qui fait foi :** `npm run check`. Lance-la avant de dire qu'une tâche est finie.

## Où vivent les choses

| Besoin | Fichier(s) |
|---|---|
| Les règles de tri des sorties (âges, 20 h, catégories, pilules) et la lecture des deux sources | `scripts/sorties.ts`, la seule source ; tests dans `scripts/sorties.test.ts` |
| Les sorties ajoutées par la veille ou à la main | `donnees/sorties-ajoutees.json`, vérifié par `erreurAjout` (`scripts/sorties.ts`) et par un test |
| Les captures envoyées depuis l'appli (DEC-28) | `src/MesEnvois.svelte` (`#/envois`), tables `captures` et `envois` (`supabase/2026-12-05-captures.sql`), `scripts/captures.ts` (`npm run captures`, compte robot) ; la consigne de la tâche dans `docs/veille.md` |
| Les sorties prêtes à afficher | la table `sorties` de Supabase (schéma et règles d'accès : `supabase/schema.sql`), remplie par le script ; `public/sorties.json` en copie pour la veille, jamais édité à la main |
| Ce que l'écran montre d'une sortie (jours, horaires, âge, distance, tri) | `src/lib/affichage.ts`, testé dans `src/lib/affichage.test.ts` |
| Les écrans | `src/App.svelte` (liste ; `#/carte` ; `#/favoris` ; `#/gerer`, `#/envois`, `#/masquees` ; `#/sortie/<id>` ouvre la liste sur une sortie), `src/Onglets.svelte` (barre du bas), `src/SortieResume.svelte` (une sortie et ses actions), `src/Correction.svelte` (panneau du crayon), `src/Carte.svelte` (repliée ou dépliée), `src/MesFavoris.svelte`, `src/PourQui.svelte` |
| Les favoris (stockage local) | `src/lib/favoris.ts`, testé dans `src/lib/favoris.test.ts` |
| Les corrections d'âge et le statut actif / inactif (DEC-26) | colonnes `corrige` et `statut` de la base ; `src/lib/corrections.ts`, testé dans `src/lib/corrections.test.ts` ; connexion dans `src/lib/base.ts` |
| Les textes de l'interface | `src/textes.ts` |
| Le logo, le favicon et l'icône d'écran d'accueil (DEC-33) | `public/` (copiés tels quels par Vite), liés dans `index.html` |

## Conventions non négociables

- **Voix :** tutoiement, phrases courtes, les faits avant tout. On dit « une sortie », jamais « événement » ; les autres traductions sont dans le lexique de [`docs/parcours.md`](docs/parcours.md). Le détail vit dans `PRODUCT.md`.
- **Design :** les couleurs, polices et composants viennent de `DESIGN.md`. Réutilise un composant existant avant d'en créer un ; n'invente ni couleur ni police.
- **Honnêteté sur l'info :** une donnée inconnue (âge, prix) s'affiche « non précisé », jamais devinée. Le lien vers la source est toujours là.
- **Neutralité :** l'ordre suit la date, la distance et l'âge. Jamais de mise en avant sans raison affichée.
- **Contenu :** tout texte d'interface vit dans `src/textes.ts`, jamais en dur dans un composant.
- **Mobile et accessibilité :** mobile d'abord, utilisable d'une main, cibles tactiles d'au moins 44 px. Jamais une information portée par la seule couleur (« Gratuit », « Réservation nécessaire », compatibilité par âge : toujours écrits). Chaque pictogramme a un nom lisible par les lecteurs d'écran.
- **Pas de compte en V1 :** les favoris vivent sur l'appareil.

## Comment tu travailles avec moi

- **Montre avant d'étendre :** un premier écran, mon retour, puis la suite.
- **En cas de doute, demande.** N'invente jamais un chiffre, un témoignage ou une source.
- **Git :** tu peux pousser sur `main` pour les sujets non structurants (doc, texte, petite correction). Pour un sujet structurant (stack, modèle de données, parcours, design), demande-moi avant.
- **Tests :** je vérifie moi-même. Quand une itération est prête, lance la vérification, puis demande-moi de tester.

## Contrat de maintenance de la doc

La doc fait partie du code. En fin de session, avant de conclure :

| Si tu as… | Mets à jour… |
|---|---|
| livré ou commencé une tâche, trouvé une piste | `docs/now.md` |
| tranché un choix (produit, design, technique) | `docs/decisions.md`, une entrée DEC-xx |
| changé une étape du parcours | `docs/parcours.md` |
| changé la cible, la promesse ou la voix | `PRODUCT.md`, et `docs/discovery.md` si la cible ou le problème bougent |
| touché aux couleurs, polices ou composants | `DESIGN.md` |
| ajouté une commande, un dossier ou une convention | ce fichier |

Si rien de tout ça n'a bougé, ne touche à rien. Dans Claude Code, un hook te le rappelle quand du code a changé sans la doc (`.claude/hooks/doc-reminder.sh`).
