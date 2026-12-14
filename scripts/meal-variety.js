import { addDays } from "./week-calendar.js";

const families = [
  ["pizza", /\bpizzas?\b/],
  ["soupe ou velouté", /\b(soupes?|veloutes?|potages?|mouline)\b/],
  ["gratin", /\bgratins?\b/],
  ["tarte ou quiche", /\b(quiches?|tartes?)\b/],
  ["pâtes crémeuses", /(?=.*\b(pates|penne|pennes|coquillettes|fusilli|farfalle|tagliatelles?|spaghettis?|rigatoni|macaronis?)\b)(?=.*\b(cremeu(?:x|ses?)|creme)\b)/],
  ["curry ou dhal", /\b(currys?|d[ah]*ls?)\b/],
  ["chili", /\bchilis?\b/],
  ["risotto ou pilaf", /\b(risottos?|orzottos?|blesottos?|pilafs?)\b/],
  ["plats d’œufs", /\b(frittatas?|omelettes?|shakshukas?)\b/],
  ["parmentier", /\bparmentiers?\b/],
];

export function dinnerFamily(title = "") {
  const normalized = title.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
  return families.find(([, pattern]) => pattern.test(normalized))?.[0];
}

export function dinnerVarietyErrors(candidate, history) {
  const historicalDinners = new Map(
    history.filter((week) => week.week !== candidate.week && week.start_date < candidate.start_date)
      .flatMap((week) => week.days.map((day) => [day.date, day.meals.find((meal) => meal.type === "dinner")]))
  );
  return candidate.days.flatMap((day) => {
    const current = day.meals.find((meal) => meal.type === "dinner");
    const family = dinnerFamily(current?.recipe_title);
    if (!family) return [];
    const previousDates = [addDays(day.date, -7), addDays(day.date, -14)];
    if (!previousDates.every((date) => dinnerFamily(historicalDinners.get(date)?.recipe_title) === family)) return [];
    return [`${day.label} : ${family} déjà au dîner les ${previousDates.join(" et ")}. Choisir un autre type de plat.`];
  });
}
