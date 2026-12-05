// Corrections d'une sortie, rangées dans la base (DEC-26, remplace le stockage local de DEC-25).
import type { Sortie } from "../../scripts/sorties.ts";

/** Une clé absente = pas de correction ; null = « non précisé ». masquee passe par le statut. */
export interface Correction {
  ageMin?: number | null;
  ageMax?: number | null;
  masquee?: boolean;
}

export interface SortieEnBase extends Sortie {
  statut: "actif" | "inactif";
  corrige: Correction | null;
}

/** Remplace les âges par ceux corrigés à la main. */
export function appliquer<T extends SortieEnBase>(sorties: T[]): T[] {
  return sorties.map((s) => {
    const c = s.corrige;
    return c ? { ...s, ageMin: c.ageMin !== undefined ? c.ageMin : s.ageMin, ageMax: c.ageMax !== undefined ? c.ageMax : s.ageMax } : s;
  });
}
