import { readFile } from "node:fs/promises";
import { currentWeek } from "./week-calendar.js";
import { dinnerVarietyErrors } from "./meal-variety.js";

const weekId = process.argv[2] ?? currentWeek().week;
if (!/^\d{4}-W\d{2}$/.test(weekId)) throw new Error(`Semaine ISO invalide : ${weekId}`);
const { weeks } = JSON.parse(await readFile(new URL("../dist/data/weeks.json", import.meta.url), "utf8"));
const candidate = weeks.find((week) => week.week === weekId);
if (!candidate) throw new Error(`${weekId} introuvable dans le site généré. Lancer npm run site:build après avoir préparé le menu.`);
const errors = dinnerVarietyErrors(candidate, weeks);
if (errors.length) {
  console.error(`Variété ${weekId} :\n- ${errors.join("\n- ")}`);
  process.exitCode = 1;
} else {
  console.log(`Variété ${weekId} : aucune famille reconnue répétée trois semaines de suite le même soir.`);
}
