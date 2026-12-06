import { test } from "node:test";
import assert from "node:assert/strict";
import type { Sortie } from "../../scripts/sorties.ts";
import { age, convientA, dateLongue, estTerminee, filtrer, horaire, resumeAges, sortiesDuJour, troisJours } from "./affichage.ts";
import { NANTES } from "./geo.ts";

const base = {
  id: "x", source: "metropole", titre: "T", description: null, date: "2026-12-05", debut: "10:00", fin: "12:00",
  lieu: null, adresse: null, ville: null, lat: 47.218, lon: -1.554, ageMin: null, ageMax: null, pilule: null,
  type: null, gratuit: null, prix: null, reservation: null, complet: null, image: null, lienSource: null,
  lienOrganisateur: null, accesFauteuil: null,
} satisfies Sortie;

test("trois jours à partir d'aujourd'hui, heure de Paris", () => {
  // 23 h 30 à Paris le 4 décembre = 22 h 30 UTC
  assert.deepEqual(troisJours(new Date("2026-12-04T22:30:00Z")), ["2026-12-04", "2026-12-05", "2026-12-06"]);
  assert.deepEqual(troisJours(new Date("2026-12-04T23:30:00Z")), ["2026-12-05", "2026-12-06", "2026-12-07"]);
});

test("une sortie finie aujourd'hui disparaît, une sortie sans fin reste (DEC-09)", () => {
  assert.equal(estTerminee(base, "2026-12-05", "12:30"), true);
  assert.equal(estTerminee(base, "2026-12-05", "11:00"), false);
  assert.equal(estTerminee({ ...base, fin: null }, "2026-12-05", "23:00"), false);
});

test("horaires : à venir, en cours, inconnus", () => {
  assert.equal(horaire(base, "2026-12-05", "09:00"), "10 h – 12 h");
  assert.equal(horaire(base, "2026-12-05", "11:00"), "Jusqu'à 12 h");
  assert.equal(horaire({ ...base, debut: "14:30", fin: null }, "2026-12-04", "09:00"), "14 h 30");
  assert.equal(horaire({ ...base, debut: null }, "2026-12-05", "09:00"), "Horaires non précisés");
});

test("âge écrit en toutes lettres, jamais deviné", () => {
  assert.equal(age({ ...base, ageMin: 4, ageMax: 6 }), "4-6 ans");
  assert.equal(age({ ...base, ageMin: 6 }), "Dès 6 ans");
  assert.equal(age(base), "Âge non précisé");
});

test("les sorties du jour sont triées par distance", () => {
  const loin = { ...base, id: "loin", lat: 47.5 };
  const pres = { ...base, id: "pres" };
  const autreJour = { ...base, id: "autre", date: "2026-12-06" };
  const r = sortiesDuJour([loin, pres, autreJour], "2026-12-05", NANTES, new Date("2026-12-05T08:00:00Z"));
  assert.deepEqual(r.map((s) => s.id), ["pres", "loin"]);
});

test("fratrie : garde si au moins un enfant peut y aller, et l'âge inconnu (DEC-07)", () => {
  const pourGrands = { ...base, id: "grands", ageMin: 6 };
  const pourPetits = { ...base, id: "petits", ageMax: 3 };
  const inconnu = { ...base, id: "inconnu" };
  const ids = (ages: number[]) => filtrer([pourGrands, pourPetits, inconnu], ages, []).map((s) => s.id);
  assert.deepEqual(ids([3, 6]), ["grands", "petits", "inconnu"]);
  assert.deepEqual(ids([4]), ["inconnu"]);
  assert.deepEqual(ids([]), ["grands", "petits", "inconnu"]);
  assert.equal(convientA(pourGrands, 3), false);
  assert.equal(convientA(inconnu, 3), null);
});

test("types : les sorties sans pilule ne sortent que sans filtre de type (DEC-15)", () => {
  const conte = { ...base, id: "conte", pilule: "Histoires" as const };
  const sansPilule = { ...base, id: "rare" };
  assert.deepEqual(filtrer([conte, sansPilule], [], ["Histoires"]).map((s) => s.id), ["conte"]);
  assert.deepEqual(filtrer([conte, sansPilule], [], []).map((s) => s.id), ["conte", "rare"]);
});

test("date en toutes lettres", () => {
  assert.equal(dateLongue("2026-12-05"), "Samedi 5 décembre");
});

test("bouton Âge : une suite en fourchette, au-delà de 3 âges épars le nombre", () => {
  assert.equal(resumeAges([5]), "5 ans");
  assert.equal(resumeAges([7, 3]), "3, 7 ans");
  assert.equal(resumeAges([5, 3, 4, 6]), "3-6 ans");
  assert.equal(resumeAges([3, 5, 7]), "3, 5, 7 ans");
  assert.equal(resumeAges([3, 5, 7, 9]), "4 choisis");
});
