// La teinte et le pictogramme de chaque pilule (DEC-30), pour la tuile d'une sortie et son point sur la carte.
// Le type reste toujours écrit en étiquette : la teinte n'est qu'un repère en plus.
import type { Sortie } from "../../scripts/sorties.ts";

const STYLES: Record<string, { teinte: string; picto: string }> = {
  Histoires: { teinte: "#D9EDE3", picto: "M3 6c3-1.5 6-1.5 9 0v13c-3-1.5-6-1.5-9 0zM21 6c-3-1.5-6-1.5-9 0v13c3-1.5 6-1.5 9 0z" },
  "Ateliers et jeux": { teinte: "#FFE3EE", picto: "M12 3a9 9 0 1 0 0 18c1.1 0 1.6-.8 1.2-1.7-.5-1 .2-2.3 1.6-2.3H17a4 4 0 0 0 4-4c0-5.5-4-10-9-10zM7.5 11.5h.01M10 7.5h.01M15 7.5h.01" },
  Spectacles: { teinte: "#E7E4F7", picto: "M4 7h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4zM14 7v10" },
  "Expos et visites": { teinte: "#E6EFCF", picto: "M4 5h16v14H4zM4 15l5-5 4 4 3-3 4 4" },
  "Fêtes et marchés": { teinte: "#F7EAD6", picto: "M12 3l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.3 6.8 19l1-5.8-4.2-4.1 5.8-.8z" },
};
const SANS_PILULE = { teinte: "#E6EEEA", picto: "M4 6h16v14H4zM4 10h16M9 3v5M15 3v5" };

export const stylePilule = (s: Pick<Sortie, "pilule">) => (s.pilule && STYLES[s.pilule]) || SANS_PILULE;
