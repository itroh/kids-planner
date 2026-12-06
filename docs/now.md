# Maintenant, ensuite, plus tard

> **Fichier 6 sur 7 · le seul backlog.**
> **À quoi il sert :** une seule liste pour tout le projet, que toi et tes agents tenez à jour. Chaque ligne pointe vers sa preuve : une hypothèse (H1), une décision (DEC-02), un retour utilisateur.
> **Quand le remplir :** après les fichiers 1 à 5. Ton agent le rédige à partir des hypothèses de `docs/discovery.md` et du parcours.
> **Comment :** ton agent l'écrit ; toi, tu tranches les priorités.
> **Quand le mettre à jour :** à chaque session (ton agent le fait en fin de session), et une revue par semaine. Une tâche livrée sort de la liste.

Dernière revue : 2026-12-04

## Ce qui t'attend

- [ ] Trouver 5 parents d'enfants de 3 à 9 ans (école, crèche) pour les entretiens H1.
- [ ] Installer Node.js sur ton poste (nécessaire pour lancer le projet en local).

- [ ] Relevé des stories, du 5 au 11 décembre : chaque fois qu'une story montre une sortie pour enfants, fais une capture et envoie-la depuis « Ajouter des sorties » (DEC-28). Le 12, l'agent compte dans la table `captures` (DEC-22).
- [ ] Mettre en place l'ajout par capture (DEC-28) : coller `supabase/2026-12-05-captures.sql`, créer le compte robot, le webhook et les réglages de l'environnement cloud (étapes données en session le 2026-12-05).

## Maintenant

- **Entretiens parents (H1) :** vérifier que le problème est partagé au-delà du vécu personnel. Fait quand : 5 entretiens notés dans [`docs/discovery.md`](discovery.md) §4, et le verdict sur H1 (4 sur 5 décrivent une sortie ratée sans qu'on le leur souffle).

## En cours de mesure

- **Relevé des stories Instagram (DEC-22) :** du 5 au 11 décembre. Ensuite, l'agent lit les captures de `releve-stories/`, vérifie chaque sortie dans les sources pour sa date, et note le résultat dans [`docs/spike-donnees.md`](spike-donnees.md). Seuil : si plus d'une sortie sur trois manque, on passe à la piste « demander aux comptes » ou à l'ajout à la main.

## Ensuite

- **Premier écran, liste + carte, avec de vraies données :** étape ① et pilules de jour faites le 2026-12-04, en test. Filtres d'âge et de type, mention « pour qui » et état « rien trouvé » faits le 2026-12-04, en test. L'étape ② est complète pour la V1 (le changement de lieu est sorti, DEC-18).
- **Actions sur la liste et Mes favoris :** étape ③ (DEC-19), faite le 2026-12-04, en test.
- **Veille des lieux (DEC-24) :** fichier `donnees/sorties-ajoutees.json` et consigne [`docs/veille.md`](veille.md) faits le 2026-12-04 ; l'agent tourne chaque lundi à 7 h (tâche planifiée « kids-planner · veille des lieux »). Premier passage le 2026-12-04 : 8 sorties, fusionnées. Restent illisibles depuis le cloud : Stereolux, Muséum, musée Jules Verne (certificat) ; programme Katorza à trouver. À juger après 3 semaines : combien de sorties ajoutées, combien de pull requests refusées.
- **Ajout de sorties par capture (DEC-28) :** code fait le 2026-12-05 ; reste la mise en place côté Supabase et cloud, puis un essai de bout en bout. Une capture d'une sortie déjà dans l'agenda de la métropole n'est pas affichée deux fois (DEC-34). À juger après 3 semaines : nombre de captures, part publiée sans revue, part illisible (au-delà d'une sur trois à revoir, la lecture ne fait pas gagner de temps).
- **Accès réservé (DEC-29) :** fait le 2026-12-05 : site sur `kids-planner-3xa.pages.dev` derrière Cloudflare Access (code par e-mail, session de 2 semaines), GitHub Pages arrêté. Ajouter un parent = ajouter son e-mail à la règle « invités » (Zero Trust > Access). Méthode de connexion : **One-time PIN seul** (Integrations › Identity providers, puis l'onglet Login methods de l'application, avec Instant Auth) ; avec le fournisseur « Cloudflare » coché, la porte demande un compte Cloudflare (corrigé le 2026-12-06).
- **Refonte de l'interface (DEC-30) :** faite le 2026-12-05, à tester sur téléphone (onglets, carte dépliée, panneau de correction). L'écran de connexion a un bouton « Retour à la liste » pour le quitter si on l'a ouvert par erreur (2026-12-06).
- **Test du prototype avec 3 parents (H3) :** ils ouvrent une fiche en moins de 2 minutes ? Reprendre la liste « À tester » de [`docs/parcours.md`](parcours.md). Effort S.

## Plus tard, ou à trancher

- Planifier à l'avance, à n'importe quelle date, et les alertes (« c'est déjà complet ») : la direction à terme (DEC-08).
- Élargir les sources automatiques : l'agrégat OpenAgenda apporte peu (mesure du 2026-12-04) ; le vrai trou, ce sont les fêtes des communes (Orvault, Basse-Goulaine, Saint-Julien-de-Concelles…). Piste : sites des mairies, Intramuros, PanneauPocket `[à vérifier]`. Voir [`docs/spike-donnees.md`](spike-donnees.md).
- **Signaler une sortie qui ne convient pas** (idée du 2026-12-04) : sur la fiche, un pictogramme « Signaler » avec un motif court. Piste préférée : la sortie disparaît tout de suite chez le parent (stockage local), le signalement arrive à qui gère le site (par ex. Google Form pré-rempli), et après validation l'identifiant va dans un fichier d'exclusions que le script de la nuit applique pour tous. Un retrait automatique après N signalements demanderait un serveur (hors DEC-16).
- Changer de lieu avec un champ « Ville ou code postal » (géocodage par l'API Adresse), sorti de la V1 par DEC-18.
- Mesurer l'activation (clic sur le bouton principal, DEC-20) avec GoatCounter, quand d'autres parents utiliseront le site.
- Un fournisseur de fonds de carte à la place des tuiles OpenStreetMap, quand le trafic dépassera l'usage personnel.
- Des comptes, pour retrouver ses favoris sur tous ses appareils.
- L'accès PMR et poussette, si les sources le renseignent.
- ~~Un vrai nom pour le produit.~~ Fait le 2026-12-06 : « Pousse dehors » (DEC-32). Logo « la pousse dehors » en place (DEC-33).

## Questions ouvertes

Elles vivent dans [`docs/discovery.md`](discovery.md) §9 et dans la section « À tester » de [`docs/parcours.md`](parcours.md).
