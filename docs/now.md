# Maintenant, ensuite, plus tard

Dernière revue : 2026-12-06

## Maintenant

- **Entretiens parents (H1) :** trouver 5 parents d'enfants de 3 à 9 ans (école, crèche), puis vérifier que le problème est partagé au-delà du vécu personnel. Fait quand : 5 entretiens notés dans [`docs/discovery.md`](discovery.md) §4, et le verdict sur H1 (4 sur 5 décrivent une sortie ratée sans qu'on le leur souffle).

- **Lieux et Activités (DEC-38) :** sources mesurées le 2026-12-07 ([`docs/spike-donnees.md`](spike-donnees.md)). À trancher : les types des lieux, l'âge affiché pour un lieu, et métropole seule ou tout le rayon d'1 h pour le premier pas. Puis : choix Lieux / Activités et premiers lieux depuis les équipements publics de la métropole.

## En cours de mesure

- **Relevé des stories Instagram (DEC-22) :** du 5 au 11 décembre : à chaque story qui montre une sortie pour enfants, fais une capture et envoie-la depuis « Ajouter des sorties » (DEC-28). Le 12, l'agent lit les captures de `releve-stories/`, vérifie chaque sortie dans les sources pour sa date, et note le résultat dans [`docs/spike-donnees.md`](spike-donnees.md). Seuil : si plus d'une sortie sur trois manque, on passe à la piste « demander aux comptes » ou à l'ajout à la main.

## Ensuite

- **Veille des lieux (DEC-24) :** fichier `donnees/sorties-ajoutees.json` et consigne [`docs/veille.md`](veille.md) faits le 2026-12-04 ; l'agent tourne chaque lundi à 7 h (tâche planifiée « Pousse dehors · veille des lieux »). Premier passage le 2026-12-04 : 8 sorties, fusionnées. Restent illisibles depuis le cloud : Stereolux, Muséum, musée Jules Verne (certificat) ; programme Katorza à trouver. À juger après 3 semaines : combien de sorties ajoutées, combien de pull requests refusées.
- **Ajout de sorties par capture (DEC-28) :** code fait le 2026-12-05, mise en place côté Supabase et cloud faite. Une capture d'une sortie déjà dans l'agenda de la métropole n'est pas affichée deux fois (DEC-34). À juger après 3 semaines : nombre de captures, part publiée sans revue, part illisible (au-delà d'une sur trois à revoir, la lecture ne fait pas gagner de temps).
- **Accès ouvert (DEC-35) :** le 2026-12-06, Cloudflare Access est retiré et le site passe sur le projet Pages `pousse-dehors`. L'ancien projet `kids-planner` ne sert plus qu'à rediriger : le supprimer dans Cloudflare quand plus personne ne passe par l'ancienne adresse (début 2027), puis retirer l'étape « Ancienne adresse » de `.github/workflows/site.yml`.
- **Suivi des visites et des indicateurs (DEC-16, DEC-20) :** le site est ouvert depuis le 2026-12-06 (DEC-35), on peut mesurer. Brancher GoatCounter (sans cookie, donc sans bandeau) pour compter les visites, et un événement pour l'activation : le clic sur le bouton principal d'une sortie (« Site de l'organisateur » ou « Voir sur l'agenda »). Liste des autres indicateurs à trancher (ajout en favori, partage, filtres utilisés) `[à trancher]`. Fait quand : les visites et le taux d'activation (clics / visites) se lisent dans GoatCounter, et [`docs/discovery.md`](discovery.md) §7 dit l'outil et le nom de l'événement.
- **Test du prototype avec 3 parents (H3) :** ils ouvrent une fiche en moins de 2 minutes ? Reprendre la liste « À tester » de [`docs/parcours.md`](parcours.md). Effort S.

## Plus tard, ou à trancher

- Planifier à l'avance, à n'importe quelle date, et les alertes (« c'est déjà complet ») : la direction à terme (DEC-08).
- Élargir les sources automatiques : l'agrégat OpenAgenda apporte peu (mesure du 2026-12-04) ; le vrai trou, ce sont les fêtes des communes (Orvault, Basse-Goulaine, Saint-Julien-de-Concelles…). Piste : sites des mairies, Intramuros, PanneauPocket `[à vérifier]`. Voir [`docs/spike-donnees.md`](spike-donnees.md).
- **Signaler une sortie qui ne convient pas** (idée du 2026-12-04) : sur la fiche, un pictogramme « Signaler » avec un motif court. Piste préférée : la sortie disparaît tout de suite chez le parent (stockage local), le signalement arrive à qui gère le site (par ex. Google Form pré-rempli), et après validation l'identifiant va dans un fichier d'exclusions que le script de la nuit applique pour tous. Un retrait automatique après N signalements demanderait un serveur (hors DEC-16).
- Changer de lieu avec un champ « Ville ou code postal » (géocodage par l'API Adresse), sorti de la V1 par DEC-18.
- Un fournisseur de fonds de carte à la place des tuiles OpenStreetMap, quand le trafic dépassera l'usage personnel.
- Des comptes, pour retrouver ses favoris sur tous ses appareils.
- L'accès PMR et poussette, si les sources le renseignent.

## Questions ouvertes

Elles vivent dans [`docs/discovery.md`](discovery.md) §9 et dans la section « À tester » de [`docs/parcours.md`](parcours.md).
