import { test } from "node:test";
import assert from "node:assert/strict";
import { appliquer, type SortieEnBase } from "./corrections.ts";

const base = {
  id: "a", source: "metropole", titre: "Lecture", description: null, date: "2026-12-05",
  debut: "11:00", fin: "12:00", lieu: "Médiathèque", adresse: "1 rue X", ville: "Nantes", lat: 47.2, lon: -1.5,
  ageMin: null, ageMax: null, pilule: "Histoires", type: null, gratuit: true, prix: null, reservation: null, complet: false,
  image: null, lienSource: null, lienOrganisateur: null, accesFauteuil: null, statut: "actif", corrige: null,
} satisfies SortieEnBase;

test("corrections : âge remplacé, le reste intact", () => {
  const r = appliquer([
    { ...base, corrige: { ageMin: 4, ageMax: 8 } },
    { ...base, id: "b", ageMin: 6, corrige: { ageMax: 10 } },
    { ...base, id: "c", ageMin: 5 },
  ]);
  assert.deepEqual(r.map((s) => [s.id, s.ageMin, s.ageMax]), [["a", 4, 8], ["b", 6, 10], ["c", 5, null]]);
});

test("corrections : remettre un âge à « non précisé »", () => {
  assert.equal(appliquer([{ ...base, ageMin: 6, corrige: { ageMin: null } }])[0]!.ageMin, null);
});
