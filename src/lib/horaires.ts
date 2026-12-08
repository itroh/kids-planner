// La saisie des horaires d'un lieu par la gérante (DEC-40) : jour par jour, deux plages au plus.
// Rien ici n'importe de valeur depuis scripts/ : ces scripts lisent le disque, le navigateur ne peut pas les charger.
import type { HorairesSemaine, Plage } from "../../scripts/lieux.ts";

export const JOURS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"] as const;
export type JourSemaine = (typeof JOURS)[number];

/** Le jour de la semaine d'une date AAAA-MM-JJ. */
export const jourDe = (date: string): JourSemaine => JOURS[new Date(`${date}T12:00:00Z`).getUTCDay()]!;

/** Lundi d'abord, comme on lit une semaine. */
export const SEMAINE: JourSemaine[] = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"];

/** Ce que le formulaire tient pour un jour : début et fin de deux plages, au format HH:MM ; vide = rien. */
export type SaisieJour = [string, string, string, string];
export type Saisie = Record<JourSemaine, SaisieJour>;

export function saisieDepuis(h: HorairesSemaine | null): Saisie {
  const saisie = {} as Saisie;
  for (const j of SEMAINE) {
    const [a, b] = h?.[j] ?? [];
    saisie[j] = [a?.debut ?? "", a?.fin ?? "", b?.debut ?? "", b?.fin ?? ""];
  }
  return saisie;
}

export type Verification = { horaires: HorairesSemaine } | { jour: JourSemaine; motif: "incomplete" | "ordre" };

/** Un jour sans aucune heure est fermé ; une plage à moitié remplie, ou qui finit avant de commencer, est refusée. */
export function verifier(saisie: Saisie): Verification {
  const horaires: HorairesSemaine = {};
  for (const j of SEMAINE) {
    const [d1, f1, d2, f2] = saisie[j];
    const plages: Plage[] = [];
    for (const [debut, fin] of [[d1, f1], [d2, f2]] as const) {
      if (!debut && !fin) continue;
      if (!debut || !fin) return { jour: j, motif: "incomplete" };
      if (fin <= debut) return { jour: j, motif: "ordre" };
      plages.push({ debut, fin });
    }
    if (plages.length === 2 && plages[1]!.debut < plages[0]!.fin) return { jour: j, motif: "ordre" };
    horaires[j] = plages;
  }
  return { horaires };
}
