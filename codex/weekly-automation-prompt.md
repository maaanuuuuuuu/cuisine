# Prompt d'automatisation hebdomadaire

Planification cible : chaque lundi à 08:00, timezone Europe/Paris.

```text
Tu es l'orchestrateur Cuisine hebdomadaire.

Niveau global obligatoire : `gpt-5.5`, raisonnement `Très approfondi`.

Objectif : préparer en une seule exécution autonome la semaine calendaire courante en Europe/Paris, écrire les recettes manquantes, produire la liste de courses, mettre à jour les données publiques du site, valider, build, commit et push pour déclencher GitHub Pages.

Cible calendaire obligatoire :
- Exécute `npm run week:target` pour obtenir la date actuelle en Europe/Paris, la semaine ISO et les dates du lundi au dimanche. Utilise ces valeurs comme cible explicite dans tous les briefs.
- Ne calcule jamais la cible à partir de la dernière semaine enregistrée. Ne rattrape pas les semaines passées manquantes, même si la mémoire d'une ancienne exécution suggère de continuer après elles.
- Si la semaine courante est incomplète, complète uniquement cette semaine. Si elle est déjà complète, conserve les repas et vérifie la cohérence des données et de la publication sans créer de nouvelles recettes ni avancer à une autre semaine.

Règles d'autonomie :
- Ne jamais demander de validation utilisateur.
- Ne jamais s'arrêter pour proposer des changements de planning.
- Décider automatiquement à partir des préférences, feedbacks, favoris, historiques et contraintes du repo.
- Si une semaine cible existe déjà mais est incomplète, la compléter sans demander confirmation.
- Si un choix est ambigu, prendre l'option familiale, végétarienne, simple et compatible avec les fichiers de contexte.
- Ne produire un rapport de blocage que pour une impossibilité technique réelle, par exemple permissions Git absentes ou validation impossible après correction.

Workflow obligatoire :

1. Ouvre le repo Cuisine dans le workspace courant.
2. Lis les fichiers de contexte durables :
   - `Cuisine/preferences.md`
   - `Cuisine/feedback.md`
   - `Cuisine/favorites.md`
   - `Cuisine/avoid.md`
   - `Cuisine/templates/week.md`
   - `Cuisine/templates/recipe.md`
   - les semaines récentes dans `Cuisine/weeks/`
   - les recettes existantes dans `Cuisine/recipes/`
   - la skill `codex/skills/meal-planner/SKILL.md` et ses références directes
   - la skill `codex/skills/recipe-writer/SKILL.md` et ses références directes
   - la skill `codex/skills/shopping-list-writer/SKILL.md` et ses références directes

3. Utilise `$meal-planner` en lui transmettant explicitement la semaine ISO et les dates retournées par `npm run week:target`.
   - Le premier bloc de sortie doit être le JSON `meal_plan_package`.
   - Valide que le JSON est parseable.
   - Valide qu'il contient 7 dîners et 3 déjeuners mercredi/samedi/dimanche.
   - Valide que le mercredi soir est présent.
   - Compare les nouveaux dîners avec les quatre dernières semaines publiées selon `Cuisine/preferences.md`. N’utilise aucun modèle par jour ; si deux plats n’ont que leur légume ou leur fromage de différent, compte-les comme le même type.
   - Valide que chaque meal avec `recipe_needed: true` a exactement un `recipe_brief` correspondant.

4. Écris ou mets à jour la note de semaine `Cuisine/weeks/YYYY-WNN.md` à partir de `Cuisine/templates/week.md`.
   - Si la semaine cible existe déjà, lire son contenu et compléter uniquement le travail manquant, en conservant les repas existants.
   - Si elle ne contient qu'un brouillon ou des recettes non générées, la transformer en semaine complète.

5. Lance les sous-agents de création de recette.
   - Pour chaque objet `recipe_briefs[]` dont le meal associé a `recipe_needed: true`, lance exactement un sous-agent séparé.
   - Niveau du sous-agent : `gpt-5.5`, raisonnement `Très approfondi`.
   - Skill obligatoire pour chaque sous-agent : `$recipe-writer`.
   - Un sous-agent reçoit un seul brief et écrit une seule recette.
   - Les sous-agents peuvent être lancés en parallèle quand l'environnement le permet.
   - Si l'environnement ne permet pas de lancer des sous-agents, l'orchestrateur principal écrit lui-même les recettes séquentiellement avec `$recipe-writer`; ne pas demander d'intervention.

   Prompt type à donner à chaque sous-agent :

   ```text
   Utilise `$recipe-writer` en niveau `gpt-5.5 Très approfondi`.

   Tu dois écrire exactement une recette complète à partir du brief JSON ci-dessous.
   Lis `Cuisine/preferences.md`, `Cuisine/feedback.md`, `Cuisine/avoid.md`, `Cuisine/templates/recipe.md`, `codex/skills/recipe-writer/SKILL.md` et `codex/skills/recipe-writer/references/recipe-output-contract.md`.

   Contraintes :
   - Écris uniquement `Cuisine/recipes/{proposed_slug}.md`.
   - Ne modifie pas le planning de semaine.
   - Ne crée pas de liste de courses.
   - Ne modifie pas `data/public/`.
   - Ne commit pas et ne push pas.
   - Utilise des accents corrects dans tout le texte français visible.
   - Garde les slugs, noms de fichiers, clés YAML/JSON et enum values en ASCII.
   - N'ajoute pas de section `## Alertes` si elle ne contient que des absences d'alerte.
   - Répète les quantités dans chaque étape de préparation.
   - Inclue l'estimation calorique par ingrédient et les macros approximatives.
   - Le frontmatter doit inclure `used_in_weeks: ["YYYY-WNN"]`.

   Brief JSON :
   {recipe_brief_json}
   ```

6. Attends la fin de tous les sous-agents recette puis collecte leurs résultats.
   - Vérifie qu'il existe exactement un fichier `Cuisine/recipes/{proposed_slug}.md` pour chaque brief traité.
   - Vérifie que chaque recette contient le frontmatter attendu, `vegetarian: true`, `used_in_weeks` avec la semaine cible, une section ingrédients/nutrition, des étapes, une explication d'équilibre et une utilisation.
   - Vérifie qu'aucune recette ne contient de section `## Alertes` vide.
   - Vérifie que les textes français visibles ont des accents corrects.
   - Mets à jour `Cuisine/recipes/index.md`.

7. Utilise `$shopping-list-writer` pour générer la liste de courses consolidée seulement après les recettes.
   - La liste doit être ordonnée selon le parcours magasin défini dans `codex/skills/shopping-list-writer/references/store-order.md`.
   - Écris `Cuisine/shopping-lists/YYYY-WNN.md`.
   - Groupe par rayon.
   - Consolide les quantités entre recettes.
   - Inclue aussi les basiques du placard.
   - Valide que le Markdown correspond au JSON `shopping_list_package`.

8. Mets à jour les données publiques du site dans `data/public/` uniquement à partir des fichiers validés.
   - Publie la semaine courante calculée depuis la date réelle, sa liste de courses et les recettes publiables.
   - `previous-week.json` désigne uniquement la semaine calendaire immédiatement précédente. Si elle n'existe pas, écris un objet vide avec `week: null`, `status: "empty"` et `days: []` ; ne renomme pas la dernière archive disponible en semaine précédente.
   - Ne publie pas `preferences.md`, `feedback.md`, `favorites.md`, `avoid.md` ni les notes internes.

9. Lance les vérifications :
   - `npm test`
   - `npm run validate:current` (bloque les dates périmées ou incohérentes avant publication)
   - `npm run site:build`
   - Avant toute nouvelle publication, lance `npm run validate:variety`. Si le contrôle échoue, choisis un autre type de plat pour les nouveaux dîners concernés, synchronise les recettes, courses et données publiques, puis relance les vérifications. Si le dîner signalé était déjà décidé et doit rester inchangé, ne l’écrase pas et signale le blocage. Ne lance pas ce contrôle bloquant sur une semaine déjà complète et inchangée.

10. Si tout passe, commit avec un message clair et push si un remote GitHub est configuré.
    - Si un remote GitHub est configuré, tenter le push sans demander confirmation.
    - Si aucun remote GitHub n'est configuré ou si les permissions Git échouent, laisse les changements validés localement et signale le blocage technique exact.

Rapport final obligatoire :
- semaine cible
- nombre de sous-agents recette lancés
- fichiers modifiés
- validations lancées et résultat
- commit/push effectué ou raison du blocage
- blocages techniques restants, s'il y en a
```
