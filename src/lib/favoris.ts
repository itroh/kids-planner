// DEC-10 : favoris sans compte, gardés dans le navigateur. On garde la sortie entière,
// car elle quitte sorties.json une fois passée sa date.
import type { Sortie } from "../../scripts/sorties.ts";

const CLE = "pousse-dehors:favoris"; // DEC-35 : nouvelle clé, les favoris de l'ancienne adresse ne sont pas repris

/** Bascule une sortie dans la liste ; les favoris dont la date est passée tombent. */
export function basculer(favoris: Sortie[], s: Sortie, aujourdhui: string): Sortie[] {
  const restants = favoris.filter((f) => f.date >= aujourdhui);
  return restants.some((f) => f.id === s.id) ? restants.filter((f) => f.id !== s.id) : [...restants, s];
}

export function lire(aujourdhui: string): Sortie[] {
  try {
    const liste = JSON.parse(localStorage.getItem(CLE) ?? "[]") as Sortie[];
    return liste.filter((f) => f.date >= aujourdhui).sort((a, b) => a.date.localeCompare(b.date) || (a.debut ?? "").localeCompare(b.debut ?? ""));
  } catch {
    return []; // stockage illisible ou bloqué : on repart d'une liste vide plutôt que de casser l'écran
  }
}

export function ecrire(favoris: Sortie[]): void {
  try {
    localStorage.setItem(CLE, JSON.stringify(favoris));
  } catch {
    // navigation privée ou stockage plein : le favori ne survit pas à la visite, rien d'autre à faire
  }
}
