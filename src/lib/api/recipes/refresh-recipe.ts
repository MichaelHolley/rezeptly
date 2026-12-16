import type { RecipeId } from '#lib/server/types.js';
import * as recipeService from '#lib/server/services/recipe.service.js';
import { getRecipeBySlug } from './recipes.remote';

export const refreshRecipe = async (recipeId: RecipeId) => {
	await getRecipeBySlug(await recipeService.getRecipeSlug(recipeId)).refresh();
};
