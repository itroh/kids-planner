// Les pictogrammes par type (DEC-39) : vignette d'une sortie sans photo, lieux dans la liste et sur la carte.
// Des tracés au trait fin (viewBox 24 × 24), dessinés en vert jardin.

const PICTOS: Record<string, string> = {
  Spectacles: "M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z",
  "Ateliers et jeux": "M14 4l6 6-9 9H5v-6zM12 6l6 6",
  Histoires: "M4 5h6a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H4zM20 5h-6a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h6z",
  "Expos et visites": "M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
  "Fêtes et marchés": "M5 4v17M5 5h13l-3 4 3 4H5",
  "Parcs et aires de jeux": "M12 21v-6M8 21h8M12 15a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11zM12 15l-2.5-2.5M12 12.5l2.5-2.5",
  "Musées et châteaux": "M4 21h16M5 21V10l3-2 3 2V7l1-3 1 3v3l3-2 3 2v11",
  "Bibliothèques et ludothèques": "M5 4h4v16H5zM10 4h4v16h-4zM15.5 5l3.6 1-3.4 14-3.6-1z",
  "Piscines et patinoires":
    "M3 16c2 0 2-1.5 4.5-1.5S10 16 12 16s2-1.5 4.5-1.5S19 16 21 16M3 20c2 0 2-1.5 4.5-1.5S10 20 12 20s2-1.5 4.5-1.5S19 20 21 20M8 13V6a2 2 0 0 1 4 0M16 13V6",
};

// Une sortie sans type connu : la pousse du logo.
const POUSSE = "M12 21V11M12 11c0-4 3-6 6-6 0 4-3 6-6 6zM12 14c0-3-2.5-5-5.5-5 0 3 2.5 5 5.5 5z";

export const picto = (type: string | null): string => (type && PICTOS[type]) || POUSSE;
