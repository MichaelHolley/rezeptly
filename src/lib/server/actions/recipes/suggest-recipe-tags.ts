import { ingredientNames } from '#lib/shared/ingredients.js';
import type { RecipeId, TagCategory } from '../../types';
import * as aiService from '../../services/ai.service';
import * as recipeService from '../../services/recipe.service';
import * as tagService from '../../services/tag.service';
import { resolveTags } from '../../services/util/resolve-tags';

const EMPTY_TAG_SUGGESTIONS: Record<TagCategory, string[]> = {
	type: [],
	cuisine: [],
	nutrition: [],
	diet: []
};

/** Proposes tag names per category that the recipe does not have yet. */
export const suggestRecipeTags = async (
	recipeId: RecipeId
): Promise<Record<TagCategory, string[]>> => {
	const recipe = await recipeService.getRecipeById(recipeId, { includeDrafts: true });

	const names = ingredientNames(recipe.ingredientGroups);
	if (names.length === 0) {
		return EMPTY_TAG_SUGGESTIONS;
	}

	const existingTags = await tagService.getAllTags();
	const proposed = await aiService.suggestRecipeTags(
		{
			name: recipe.name,
			description: recipe.description,
			course: recipe.course,
			ingredientNames: names,
			instructionHeadings: recipe.instructions
				.map((i) => i.heading)
				.filter((heading): heading is string => Boolean(heading))
		},
		existingTags
	);

	const currentTagKeys = new Set(recipe.tags.map((tag) => `${tag.category}::${tag.name}`));
	const resolved = resolveTags(proposed, existingTags).filter(
		(tag) => !currentTagKeys.has(`${tag.category}::${tag.name}`)
	);

	const grouped: Record<TagCategory, string[]> = {
		type: [],
		cuisine: [],
		nutrition: [],
		diet: []
	};
	for (const tag of resolved) {
		grouped[tag.category].push(tag.name);
	}

	return grouped;
};
