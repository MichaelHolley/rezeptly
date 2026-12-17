import { error } from '@sveltejs/kit';
import type { RecipeId } from '../../types';
import * as imageService from '../../services/image.service';
import * as recipeService from '../../services/recipe.service';

export const deleteRecipeImage = async (recipeId: RecipeId) => {
	const recipe = await recipeService.getRecipeById(recipeId, { includeDrafts: true });

	if (!recipe.imageUrl) {
		error(400, 'Recipe does not have an image to delete', { code: 'VALIDATION_ERROR' });
	}

	await imageService.deleteImage(recipe.imageUrl);
	await recipeService.updateRecipe(recipeId, { imageUrl: null });

	return { slug: recipe.slug };
};
