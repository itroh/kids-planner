// Ce que l'écran montre d'une sortie : jours, horaires, âge, distance, tri.
import type { Sortie } from "../../scripts/sorties.ts";
import { distanceKm, type Point } from "./geo.ts";

/** Les 3 jours des pilules (DEC-08), à l'heure de Paris. */
export function troisJours(maintenant: Date): string[] {
  const fmt = new Intl.DateTimeFormat("fr-CA", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit" });
  return [0, 1, 2].map((i) => fmt.format(new Date(maintenant.getTime() + i * 86_400_000)));
}

export function heureDeParis(maintenant: Date): string {
  return new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", hour: "2-digit", minute: "2-digit" }).format(maintenant);
}

const h = (hhmm: string) => {
  const [hh, mm] = hhmm.split(":");
  return mm === "00" ? `${Number(hh)} h` : `${Number(hh)} h ${mm}`;
};

/** DEC-09 : une sortie du jour dont l'heure de fin est passée disparaît. Sans heure de fin, on la garde. */
export function estTerminee(s: Sortie, aujourdhui: string, heure: string): boolean {
  return s.date === aujourdhui && s.fin !== null && s.fin <= heure;
}

export function horaire(s: Sortie, aujourdhui: string, heure: string): string {
  if (!s.debut) return "Horaires non précisés";
  const enCours = s.date === aujourdhui && s.debut <= heure;
  if (enCours) return s.fin ? `Jusqu'à ${h(s.fin)}` : `Commencé à ${h(s.debut)}`;
  return s.fin ? `${h(s.debut)} – ${h(s.fin)}` : h(s.debut);
}

export function age(s: Sortie): string {
  if (s.ageMin !== null && s.ageMax !== null) return `${s.ageMin}-${s.ageMax} ans`;
  if (s.ageMin !== null) return `Dès ${s.ageMin} ans`;
  if (s.ageMax !== null) return `Jusqu'à ${s.ageMax} ans`;
  return "Âge non précisé";
}

export function distance(km: number): string {
  return km < 10 ? `${km.toFixed(1).replace(".", ",")} km` : `${Math.round(km)} km`;
}

export interface SortieAffichee extends Sortie {
  km: number;
}

/** Les sorties d'un jour, sans les terminées, triées par distance (ordre neutre, DEC-03). */
export function sortiesDuJour(sorties: Sortie[], jour: string, depuis: Point, maintenant: Date): SortieAffichee[] {
  const [aujourdhui] = troisJours(maintenant);
  const heure = heureDeParis(maintenant);
  return sorties
    .filter((s) => s.date === jour && !estTerminee(s, aujourdhui!, heure))
    .map((s) => ({ ...s, km: distanceKm(depuis, s) }))
    .sort((a, b) => a.km - b.km || (a.debut ?? "").localeCompare(b.debut ?? ""));
}

/** Le résumé des âges choisis sur le bouton Âge : une suite devient « 3-6 ans » (comme sur les sorties), au-delà de 3 âges épars, leur nombre. */
export function resumeAges(ages: number[]): string {
  const a = [...ages].sort((x, y) => x - y);
  const premier = a[0]!, dernier = a[a.length - 1]!;
  if (a.length > 2 && dernier - premier === a.length - 1) return `${premier}-${dernier} ans`;
  return a.length > 3 ? `${a.length} choisis` : `${a.join(", ")} ans`;
}

/** L'âge d'un enfant est-il dans la fourchette de la sortie ? null si la source ne dit rien. */
export function convientA(s: Sortie, ageEnfant: number): boolean | null {
  if (s.ageMin === null && s.ageMax === null) return null;
  return (s.ageMin === null || ageEnfant >= s.ageMin) && (s.ageMax === null || ageEnfant <= s.ageMax);
}

/**
 * Étape ② du parcours. Âges : garde ce qui convient à au moins un enfant, et l'âge inconnu (DEC-07).
 * Types : garde les pilules choisies ; les sorties sans pilule ne sortent que sans filtre de type (DEC-15).
 */
export function filtrer<T extends Sortie>(sorties: T[], ages: number[], pilules: string[]): T[] {
  return sorties.filter(
    (s) =>
      (ages.length === 0 || ages.some((a) => convientA(s, a) !== false)) &&
      (pilules.length === 0 || (s.pilule !== null && pilules.includes(s.pilule))),
  );
}

/** « Samedi 5 décembre » */
export function dateLongue(date: string): string {
  const t = new Intl.DateTimeFormat("fr-FR", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long" }).format(new Date(`${date}T12:00:00Z`));
  return t.charAt(0).toUpperCase() + t.slice(1);
}
