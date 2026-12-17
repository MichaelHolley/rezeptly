import { deleteRecipeImage as deleteRecipeImageAction } from '#lib/server/actions/images/delete-recipe-image.js';
import { generateRecipeImage as generateRecipeImageAction } from '#lib/server/actions/images/generate-recipe-image.js';
import { adminCommand, adminForm } from '#lib/server/auth/permissions.js';
import * as imageService from '#lib/server/services/image.service.js';
import * as recipeService from '#lib/server/services/recipe.service.js';
import { getRecipeBySlug } from '../recipes/recipes.remote';
import { recipeIdSchema } from '../schemas';
import { uploadRecipeImageSchema } from './upload-recipe-image.schema';

export const uploadRecipeImage = adminForm(uploadRecipeImageSchema, async ({ recipeId, file }) => {
	const url = await imageService.uploadImage(file);
	const recipe = await recipeService.updateRecipe(recipeId, { imageUrl: url });

	await getRecipeBySlug(recipe.slug).refresh();

	return { url };
});

export const generateRecipeImage = adminCommand(recipeIdSchema, async (recipeId) => {
	const { url, slug } = await generateRecipeImageAction(recipeId);

	await getRecipeBySlug(slug).refresh();

	return { url };
});

export const deleteRecipeImage = adminCommand(recipeIdSchema, async (recipeId) => {
	const { slug } = await deleteRecipeImageAction(recipeId);

	await getRecipeBySlug(slug).refresh();

	return { success: true };
});
