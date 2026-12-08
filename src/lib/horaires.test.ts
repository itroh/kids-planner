import { test } from "node:test";
import assert from "node:assert/strict";
import { saisieDepuis, verifier } from "./horaires.ts";

const vide = () => saisieDepuis(null);

test("saisie : un jour vide est fermé, une ou deux plages sont gardées", () => {
  const s = vide();
  s.mercredi = ["10:00", "12:30", "14:00", "18:00"];
  s.samedi = ["10:00", "18:00", "", ""];
  const v = verifier(s);
  assert.ok("horaires" in v);
  assert.deepEqual(v.horaires.mercredi, [{ debut: "10:00", fin: "12:30" }, { debut: "14:00", fin: "18:00" }]);
  assert.deepEqual(v.horaires.samedi, [{ debut: "10:00", fin: "18:00" }]);
  assert.deepEqual(v.horaires.lundi, []);
});

test("saisie : une heure manquante ou dans le désordre est refusée", () => {
  const manque = vide();
  manque.mardi = ["10:00", "", "", ""];
  assert.deepEqual(verifier(manque), { jour: "mardi", motif: "incomplete" });
  const envers = vide();
  envers.jeudi = ["18:00", "10:00", "", ""];
  assert.deepEqual(verifier(envers), { jour: "jeudi", motif: "ordre" });
  const chevauche = vide();
  chevauche.jeudi = ["10:00", "14:00", "13:00", "18:00"];
  assert.deepEqual(verifier(chevauche), { jour: "jeudi", motif: "ordre" });
});

test("saisie : on retrouve dans le formulaire ce qui a été enregistré", () => {
  const s = saisieDepuis({ mercredi: [{ debut: "09:00", fin: "17:00" }], jeudi: [] });
  assert.deepEqual(s.mercredi, ["09:00", "17:00", "", ""]);
  assert.deepEqual(s.jeudi, ["", "", "", ""]);
});
