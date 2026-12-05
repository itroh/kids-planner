import { test } from "node:test";
import assert from "node:assert/strict";
import { imageASupprimer, note } from "./captures.ts";

test("captures : une note complète passe", () => {
  assert.deepEqual(note(["abc.jpg", "publiee", "", "a-c-abc-1,a-c-abc-2"]), {
    chemin: "abc.jpg", etat: "publiee", motif: null, sortieIds: ["a-c-abc-1", "a-c-abc-2"],
  });
  assert.equal(note(["abc.jpg", "illisible", "date absente"]).motif, "date absente");
});

test("captures : on refuse une note incomplète", () => {
  assert.throws(() => note(["abc.jpg", "en_attente"]), /usage/);
  assert.throws(() => note(["abc.jpg", "publiee"]), /ids/); // une sortie publiée doit se retrouver
  assert.throws(() => note(["abc.jpg", "a_revoir", "heure lue sur la capture"]), /ids/);
  assert.throws(() => note(["abc.jpg", "ecartee"]), /motif/);
  assert.throws(() => note(["abc.jpg", "publiee", "", "c-abc-1"]), /a-/);
});

test("captures : on garde l'image tant que la gérante doit la regarder", () => {
  assert.equal(imageASupprimer("publiee"), true);
  assert.equal(imageASupprimer("ecartee"), true);
  assert.equal(imageASupprimer("a_revoir"), false);
  assert.equal(imageASupprimer("illisible"), false);
});
