import { test } from "node:test";
import assert from "node:assert/strict";
import type { Sortie } from "../../scripts/sorties.ts";
import { basculer } from "./favoris.ts";

const base = {
  id: "m-1_0", source: "metropole", titre: "Lecture, en musique; 5-9 ans", description: null, date: "2026-12-05",
  debut: "11:00", fin: "12:00", lieu: "Médiathèque", adresse: "1 rue X", ville: "Nantes", lat: 47.2, lon: -1.5,
  ageMin: 5, ageMax: 9, pilule: "Histoires", type: null, gratuit: true, prix: null, reservation: null, complet: false,
  image: null, lienSource: null, lienOrganisateur: null, accesFauteuil: null,
} satisfies Sortie;

test("favoris : ajouter, retirer, oublier les sorties passées", () => {
  const passee = { ...base, id: "vieille", date: "2026-12-01" };
  let f = basculer([passee], base, "2026-12-04");
  assert.deepEqual(f.map((s) => s.id), ["m-1_0"]);
  f = basculer(f, base, "2026-12-04");
  assert.deepEqual(f, []);
});
