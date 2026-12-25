import type { CreateRecipeInput } from '#lib/api/recipes/create-recipe.schema.js';
import * as aiService from '../../services/ai.service';
import * as imageService from '../../services/image.service';
import * as recipeService from '../../services/recipe.service';
import {
	buildIngredientGroups,
	buildInstructions,
	clampPortions
} from '../../services/util/build-recipe-input';
import { buildTagInputs } from '../../services/util/build-tag-inputs';

/** Creates a recipe from the form; an attached image fills in portions, ingredients and instructions via AI. */
export const createRecipe = async ({
	name,
	description,
	tagType,
	tagCuisine,
	tagNutrition,
	tagDiet,
	imageUrl,
	importImage,
	course,
	durationMinutes
}: CreateRecipeInput) => {
	if (importImage && importImage.size > 0) {
		imageService.validateImageFile(importImage);
	}

	const extracted = importImage?.size
		? await aiService.extractRecipeFromImage(importImage)
		: { portions: null, ingredients: [], instructions: [] };

	return recipeService.createRecipe({
		name,
		description,
		imageUrl,
		course: course ?? null,
		durationMinutes: durationMinutes ?? null,
		portions: clampPortions(extracted.portions),
		ingredientGroups: buildIngredientGroups(extracted.ingredients),
		instructions: buildInstructions(extracted.instructions),
		tags: buildTagInputs({
			type: tagType,
			cuisine: tagCuisine,
			nutrition: tagNutrition,
			diet: tagDiet
		})
	});
};
