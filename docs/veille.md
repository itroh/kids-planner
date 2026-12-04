# Veille des lieux : la consigne

> **À quoi il sert :** la liste des lieux qu'aucune source ouverte ne couvre bien, et la marche à suivre pour ajouter leurs sorties pour enfants. Un agent la suit chaque lundi ; un humain peut la suivre aussi.
> **Pourquoi :** DEC-24. Le détail des trous vit dans [`docs/spike-donnees.md`](spike-donnees.md) (section « Veille »).
> **Quand le mettre à jour :** quand un lieu entre ou sort de la liste, ou quand une règle change.

## Les lieux à surveiller

| Lieu | Quartier | Où lire le programme | Ce qu'on y cherche |
|---|---|---|---|
| Théâtre 100 Noms | Île de Nantes | https://theatre100noms.com/a-laffiche/categorie/en-famille/ (une page par séance) | spectacles « jeune public » ou « en famille » |
| Stereolux | Île de Nantes | https://www.stereolux.org/ | séances jeune public, ateliers enfants |
| Muséum de Nantes | Centre-ville | https://museum.nantesmetropole.fr/ | ateliers, visites et animations enfants, vacances scolaires |
| Musée Jules Verne | Sainte-Anne | https://julesverne.nantesmetropole.fr/ | ateliers et visites enfants |
| Les Machines de l'île | Île de Nantes | https://www.lesmachines-nantes.fr/les-actualites (en décembre : /noel-aux-nefs) | animations datées pour enfants, pas l'ouverture habituelle |
| Le Cinématographe | Centre-ville | https://www.lecinematographe.com/programmation/cinema-des-enfants et ses sous-pages (/premieres-seances, /pour-les-plus-grands) | ciné-goûters, séances jeune public |
| Katorza | Centre-ville | https://www.katorza.fr/ (l'accueil n'est qu'un choix de ville : programme de Nantes `[à trouver]`) | ciné-goûters, séances jeune public |

## La marche à suivre

1. Pour chaque lieu, lis son programme des **14 prochains jours**. Une page qui ne répond pas : passe au lieu suivant et note-le dans la pull request.
2. Garde une sortie seulement si **le lieu dit lui-même** qu'elle vise des enfants (âge, « jeune public », « en famille »), qu'elle a une **date et une heure** précises et qu'elle commence **avant 20 h**. Une fourchette d'âge qui ne touche pas 3-9 ans : écarte-la.
3. Vérifie qu'elle n'est pas déjà publiée : cherche son titre dans `public/sorties.json` après `npm run sorties`. Déjà là : ne l'ajoute pas.
4. Ajoute-la à `donnees/sorties-ajoutees.json` (une entrée par séance), au format ci-dessous. Retire les entrées dont la date est passée.
5. Lance `npm run check`. Il doit passer.
6. Ouvre une pull request « Veille du <date> » qui liste les sorties ajoutées, chacune avec son lien, et les lieux non lus. **Ne la fusionne pas** : la personne qui gère le site valide.

## Les règles

- **N'invente rien.** Un âge, un prix, une heure que la page ne donne pas reste `null` ; l'écran affichera « non précisé ».
- **Pas de description recopiée en entier** : une phrase à toi, factuelle, ou `null`. Le texte et les images appartiennent aux lieux.
- **Pas d'image.**
- `lienOrganisateur` pointe vers la page de la sortie sur le site du lieu, sinon vers sa page programme.
- Coordonnées : celles de l'adresse du lieu, par l'API Adresse (`https://api-adresse.data.gouv.fr/search/?q=<adresse>`).
- `pilule` : une des 5 de DEC-15 (un film ou un ciné-goûter, c'est « Spectacles ») (« Spectacles », « Ateliers et jeux », « Histoires », « Expos et visites », « Fêtes et marchés »), ou `null`.
- Ne touche à rien d'autre que `donnees/sorties-ajoutees.json`.

## Dans l'environnement cloud

- Lance le script avec `NODE_USE_ENV_PROXY=1 npm run sorties` : sans ça, Node ne passe pas par le proxy. La connexion aux portails ouverts est parfois instable : réessaie deux ou trois fois.
- Stereolux, le Muséum et le musée Jules Verne ont renvoyé une erreur de certificat le 2026-12-04 : réessaie, et signale-les dans la pull request si ça persiste.

## Le format

```json
{
  "titre": "Merlin, les nouvelles aventures",
  "date": "2026-12-12",
  "debut": "15:00",
  "fin": "16:00",
  "lieu": "Théâtre 100 Noms",
  "adresse": "Hangar à Bananes, 21 quai des Antilles, Nantes",
  "ville": "Nantes",
  "lat": 47.2008,
  "lon": -1.5730,
  "ageMin": 5,
  "ageMax": null,
  "pilule": "Spectacles",
  "gratuit": false,
  "prix": "12 €",
  "reservation": true,
  "lienOrganisateur": "https://theatre100noms.com/…",
  "description": null
}
```

Obligatoires : `titre`, `date`, `lat`, `lon`, `lienOrganisateur`. Le script refuse une entrée incomplète (`erreurAjout` dans `scripts/sorties.ts`).
