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

## Maintenant

- **Spike données (H2) :** mesures faites le 2026-12-04, voir [`docs/spike-donnees.md`](spike-donnees.md). H2 validée pour l'existence ; le but devient l'exhaustivité. Types regroupés en 5 pilules (DEC-15), stack choisie (DEC-16). **Terminé** : sort de la liste à la prochaine revue.
- **Entretiens parents (H1) :** vérifier que le problème est partagé au-delà du vécu personnel. Fait quand : 5 entretiens notés dans [`docs/discovery.md`](discovery.md) §4, et le verdict sur H1 (4 sur 5 décrivent une sortie ratée sans qu'on le leur souffle).

## En cours de mesure

Rien pour l'instant.

## Ensuite

- **Premier écran, liste + carte, avec de vraies données :** étape ① et pilules de jour faites le 2026-12-04, en test. Filtres d'âge et de type, mention « pour qui » et état « rien trouvé » faits le 2026-12-04, en test. L'étape ② est complète pour la V1 (le changement de lieu est sorti, DEC-18).
- **Monter de version les actions GitHub** (`actions/checkout`, `setup-node`, `upload-pages-artifact`, `deploy-pages` dans `.github/workflows/site.yml`) : elles visent Node 20, déprécié sur les runners GitHub. Effort S.
- **Doublons de la source :** fusionner les sorties de même titre, même lieu et même heure (« Format paysage » saisi deux fois). Effort S.
- **Actions sur la liste et Mes favoris :** étape ③ (DEC-19), faite le 2026-12-04, en test.
- **Ajout de sorties à la main :** un formulaire réservé à l'équipe pour les sorties repérées sur les réseaux sociaux, avec le lien du post comme source. Voir [`docs/spike-donnees.md`](spike-donnees.md). Effort M.
- **Test du prototype avec 3 parents (H3) :** ils ouvrent une fiche en moins de 2 minutes ? Reprendre la liste « À tester » de [`docs/parcours.md`](parcours.md). Effort S.

## Plus tard, ou à trancher

- Planifier à l'avance, à n'importe quelle date, et les alertes (« c'est déjà complet ») : la direction à terme (DEC-08).
- Élargir les sources automatiques au-delà de l'agenda métropolitain et de la base régionale (agendas d'autres villes, OpenAgenda, DATAtourisme…), en priorité celles qui donnent l'âge et une description.
- **Signaler une sortie qui ne convient pas** (idée du 2026-12-04) : sur la fiche, un pictogramme « Signaler » avec un motif court. Piste préférée : la sortie disparaît tout de suite chez le parent (stockage local), le signalement arrive à qui gère le site (par ex. Google Form pré-rempli), et après validation l'identifiant va dans un fichier d'exclusions que le script de la nuit applique pour tous. Un retrait automatique après N signalements demanderait un serveur (hors DEC-16).
- Changer de lieu avec un champ « Ville ou code postal » (géocodage par l'API Adresse), sorti de la V1 par DEC-18.
- Mesurer l'activation (clic sur le bouton principal, DEC-20) avec GoatCounter, quand d'autres parents utiliseront le site.
- Un fournisseur de fonds de carte à la place des tuiles OpenStreetMap, quand le trafic dépassera l'usage personnel.
- Des comptes, pour retrouver ses favoris sur tous ses appareils.
- L'accès PMR et poussette, si les sources le renseignent.
- Un vrai nom pour le produit.

## Questions ouvertes

Elles vivent dans [`docs/discovery.md`](discovery.md) §9 et dans la section « À tester » de [`docs/parcours.md`](parcours.md).
