// Les captures envoyées depuis l'appli et ce que la tâche planifiée en a fait (DEC-28, table captures).
export interface Capture {
  chemin: string;
  envoyeeLe: string;
  etat: "en_attente" | "publiee" | "a_revoir" | "ecartee" | "illisible";
  motif: string | null;
  sortieIds: string[];
}

/** Le motif « à revoir » de chaque sortie publiée avec un doute, par id de sortie. */
export const motifsARevoir = (captures: Capture[]) =>
  new Map(captures.filter((c) => c.etat === "a_revoir").flatMap((c) => c.sortieIds.map((id) => [id, c.motif ?? ""] as const)));

/** Le nom du fichier dans le stockage : unique, avec une extension sûre. */
export function cheminPour(f: File) {
  const ext = f.name.split(".").pop()?.toLowerCase() ?? "";
  return `${crypto.randomUUID()}.${/^[a-z0-9]{1,5}$/.test(ext) ? ext : "jpg"}`;
}
