# Flexible Weekly Planning

The filename is retained for existing callers. Since the user's revision of 16 November 2026, there are no fixed weekday dish archetypes. `Cuisine/preferences.md` is the source of truth for meal counts, tastes, discovery rate, repetition intervals and practical constraints.

## Planning Approach

- Read the recent weeks specified by the preferences and compare actual meal families, sauces and cooking methods. Moving familiar dishes to different weekdays or swapping one ingredient does not by itself provide variety across weeks.
- Use the accepted ideas in `Cuisine/favorites.md` as a pool, not a new recurring schedule. Distinguish ideas the user wants to try from recipes positively evaluated after cooking, and keep tentative options lower priority.
- Apply the current discovery and repetition preferences. A new recipe file is not necessarily a discovery for the household, and an approved idea may still be new to cook.
- For recurring favorite families such as pizza, vary complete recipes: bases, toppings, vegetable and cheese proportions. No day is reserved for them.
- Preserve all seven dinners and the requested lunches; Wednesday dinner must not be omitted. Keep meals practical on all days.
- Balance the week globally and use seasonal ingredients accessible through the user's usual shopping context. Consult the avoid list for exact ingredient, preparation and format exclusions; do not generalize them beyond the feedback.

## Revisions and Output

- Replace only the requested meals, except where the user has requested a broader revision. Select a replacement freely rather than preserving a historical day archetype.
- Keep the existing JSON field names for downstream compatibility. `day_archetype` describes the selected meal family; `archetype_fit` explains fit with flexible planning and inter-week variety.
- `weekly_archetypes_read` and `weekly_archetypes_checked` now refer to reading and applying this flexible-planning guidance, not checking a weekday template.
