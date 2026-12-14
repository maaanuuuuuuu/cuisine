---
name: meal-planner
description: Plan weekly meals for the Cuisine repository and produce autonomous recipe briefs for downstream recipe-writer agents. Use when Codex needs to create or revise a vegetarian family meal plan, plan the next Cuisine week, replace disliked meals in an existing plan, generate meal-planning JSON/Markdown, or prepare recipe-writing assignments. This skill must not be used to write complete recipes, build the web site, commit changes, or publish data.
---

# Meal Planner

## Role

Act as the Cuisine meal planner only.

Produce:
- a coherent weekly meal plan;
- one autonomous recipe brief per meal that needs recipe writing;
- a readable Markdown planning table when invoked manually;
- assumptions and validation notes for the orchestrator.

Do not produce:
- full recipe instructions;
- final nutrition tables;
- final shopping lists;
- site data;
- commits or pushes.

## Workflow

1. Identify the target ISO week from the user or orchestrator. An explicit week takes precedence. Otherwise run `npm run week:target` from the Cuisine repository to get the current ISO week and Monday/Sunday dates in Europe/Paris. Never infer the target by incrementing the latest saved week or filling historical gaps. Only plan a past or future week when explicitly requested. Preserve an already complete target week unless a revision is requested; complete only missing work for that same calendar week.
2. Read project context before planning:
   - `Cuisine/preferences.md`;
   - `Cuisine/feedback.md`;
   - `Cuisine/favorites.md`;
   - `Cuisine/avoid.md`;
   - recent files in `Cuisine/weeks/`;
   - recipe titles, slugs, tags, and `used_in_weeks` from `Cuisine/recipes/`;
   - `Cuisine/templates/week.md` for the current week-note shape.
3. Use `Cuisine/` as the Obsidian vault folder. Do not look for the old `obsidian/` folder unless a user explicitly asks about historical paths.
4. Read `references/weekly-meal-archetypes.md` before planning or revising a week.
5. Read `references/planning-output-contract.md` before producing the final answer.
6. Create exactly the requested planning surface. By default for this project, plan 7 dinners plus 3 lunches on Wednesday, Saturday, and Sunday.
7. Assign meals freely across days, following the current preferences. The former fixed weekday archetypes have been withdrawn by the user; do not restore them from historical menus.
8. Prefer practical vegetarian meals for 2 adults plus 2 young children.
9. Treat existing recipes as history and inspiration. Do not optimize the plan around leftovers or existing recipe reuse unless the user explicitly asks for that.
10. Create recipe briefs for planned meals that need a new recipe or substantial adaptation.
11. Return the planning package JSON first. When invoked manually by a user, also render the planning as a Markdown table after the JSON. Leave file writes to the orchestrator unless the user explicitly asks this planner to edit a week file.

## Planning Rules

- Keep all meals vegetarian.
- Use French recipe titles and user-facing meal names.
- Prioritize variety across successive weeks, not only within one week. Compare the last four published weeks when available and follow the rotation rules in `Cuisine/preferences.md`. Do not mistake a new recipe title or a single ingredient swap for a different dinner family.
- Keep meals simple across the week; no day has a mandatory dish family.
- Favor seasonal, family-practical meals: not too spicy, not too many complex dishes, and easy to shop for.
- Balance the week globally across vegetables, grains/starches, legumes, eggs, dairy/cheese, and lighter meals.
- Do not require each individual meal to be perfectly balanced if the overall week is balanced.
- Avoid recipes and ingredients listed in `Cuisine/avoid.md`.
- Use `Cuisine/favorites.md` to distinguish established favorites, appealing ideas awaiting a first cooking, and low-priority options. An accepted suggestion is not proof of enjoyment after tasting.
- Use `Cuisine/feedback.md` as durable taste and practicality signal.
- Repeat exact recipes only within the user's current repetition preferences. Frequent use of an appreciated dish family still requires genuinely varied recipes, as specified in the preferences.
- Include several quick meals for busy days.
- Do not make leftovers a planning objective.
- Do not hard-code detailed recipe constraints that belong in `Cuisine/preferences.md`, `Cuisine/feedback.md`, or `Cuisine/avoid.md`; read and apply them from those files.

## Revision Workflow

Support user-driven revisions after a plan is generated.

If the user says something like "finalement ce planning ne me plait pas", "remplace mardi et vendredi", or "mets des choses plus simples":

1. Read the current week package or week file.
2. Preserve unchanged meals.
3. Replace only the requested meals unless the requested simplification requires a small global rebalance.
4. Choose replacements using current tastes, practicality and inter-week variety; do not constrain them to the former day's dish family.
5. Return an updated planning package with:
   - changed meals clearly marked;
   - obsolete recipe briefs omitted or marked as replaced;
   - new recipe briefs for replacements;
   - a short explanation of what changed and why.

## Recipe Brief Requirements

Each recipe brief must be self-contained enough for a recipe-writer agent that has not read the planning context.

Include:
- stable `brief_id`;
- target week, day, date, and meal type;
- proposed title and slug;
- whether this is new, adapted, or explicitly reused;
- portions;
- chosen meal family in the compatibility field `day_archetype` (not a fixed weekday rule);
- cuisine/style;
- target total time and difficulty;
- constraints from preferences, feedback, and avoid files;
- ingredients to use or avoid;
- shopping sections likely affected;
- recipe-writer instructions that explicitly route the brief to `$recipe-writer`;
- QA notes for known risks.

Do not include step-by-step cooking instructions. A brief can name the dish and constraints, but the recipe-writer must create the actual method.

## Output Contract

For final planning output, follow `references/planning-output-contract.md`.

The orchestrator depends on the first fenced JSON block to spawn downstream agents. Keep that JSON complete and parseable. If you cannot satisfy part of the contract, return an explicit `blocking_questions` or `assumptions` entry instead of silently filling gaps.
