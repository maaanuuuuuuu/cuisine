import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dinnerFamily, dinnerVarietyErrors } from "./meal-variety.js";

function week(id, date, title, type = "dinner") {
  return { week: id, start_date: date, days: [{ date, label: `Lundi ${date}`, meals: [{ type, recipe_title: title }] }] };
}
const w49 = week("2026-W49", "2026-11-30", "Pâtes crémeuses au chou kale, haricots blancs et ricotta");
const w50 = week("2026-W50", "2026-12-07", "Pâtes crémeuses aux épinards et au citron, tofu doré");
const w51 = week("2026-W51", "2026-12-14", "Penne crémeuses au brocoli, petits pois et citron");

test("détecte le retour des pâtes crémeuses trois lundis de suite, malgré des recettes différentes", () => {
  const messages = dinnerVarietyErrors(w51, [w50, w51, w49]);
  assert.equal(messages.length, 1);
  assert.match(messages[0], /pâtes crémeuses.*2026-12-07.*2026-11-30/);
});

test("accepte un dîner d’une autre famille après deux lundis de pâtes crémeuses", () => {
  const candidate = week("2026-W51", "2026-12-14", "Curry de chou-fleur et pois chiches");
  assert.deepEqual(dinnerVarietyErrors(candidate, [w49, w50]), []);
});

test("ne confond pas une semaine absente ou un déjeuner avec un dîner consécutif", () => {
  assert.deepEqual(dinnerVarietyErrors(w51, [w49]), []);
  const lunch = week("2026-W50", "2026-12-07", w50.days[0].meals[0].recipe_title, "lunch");
  assert.deepEqual(dinnerVarietyErrors(w51, [w49, lunch]), []);
});

test("la règle vaut aussi pour un autre jour et un autre type de plat, y compris au changement d’année", () => {
  const saturday = (id, monday, date, title) => ({
    ...week(id, monday, title),
    days: [{ date, label: `Samedi ${date}`, meals: [{ type: "dinner", recipe_title: title }] }],
  });
  const a = saturday("2026-W51", "2026-12-14", "2026-12-19", "Pizza blanche aux poireaux");
  const b = saturday("2026-W52", "2026-12-21", "2026-12-26", "Pizza aux champignons");
  const c = saturday("2026-W53", "2026-12-28", "2027-01-02", "Pizza au brocoli");
  assert.match(dinnerVarietyErrors(c, [a, b])[0], /Samedi.*pizza/);
});

test("ne classe pas une soupe aux pâtes et un risotto crémeux comme des pâtes crémeuses", () => {
  assert.equal(dinnerFamily("Soupe aux petites pâtes, crème et légumes"), "soupe ou velouté");
  assert.equal(dinnerFamily("Risotto crémeux aux poireaux"), "risotto ou pilaf");
  assert.equal(dinnerFamily("Nouilles sautées au tofu"), undefined);
});

test("le fichier de préférences ne réintroduit pas de tableau de plats par jour", () => {
  const preferences = readFileSync(new URL("../Cuisine/preferences.md", import.meta.url), "utf8");
  assert.doesNotMatch(preferences, /^\s*\|\s*(Lundi|Mardi|Mercredi|Jeudi|Vendredi|Samedi|Dimanche)\s*\|/im);
});
