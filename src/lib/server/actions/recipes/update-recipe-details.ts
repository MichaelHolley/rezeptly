import type { UpdateRecipeDetailsInput } from '#lib/api/recipes/update-recipe-details.schema.js';
import * as recipeService from '../../services/recipe.service';
import { buildTagInputs } from '../../services/util/build-tag-inputs';

export const updateRecipeDetails = async ({
	recipeId,
	name,
	description,
	tagType,
	tagCuisine,
	tagNutrition,
	tagDiet,
	imageUrl,
	course,
	durationMinutes
}: UpdateRecipeDetailsInput) => {
	const previousSlug = await recipeService.getRecipeSlug(recipeId);

	const recipe = await recipeService.updateRecipe(recipeId, {
		name,
		description,
		imageUrl,
		course: course ?? null,
		durationMinutes: durationMinutes ?? null,
		tags: buildTagInputs({
			type: tagType,
			cuisine: tagCuisine,
			nutrition: tagNutrition,
			diet: tagDiet
		})
	});

	return { slug: recipe.slug, previousSlug };
};
