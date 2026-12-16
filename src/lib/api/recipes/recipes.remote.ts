import { query } from '$app/server';
import { createRecipe as createRecipeAction } from '#lib/server/actions/recipes/create-recipe.js';
import { importRecipeFromImage as importRecipeFromImageAction } from '#lib/server/actions/recipes/import-recipe-from-image.js';
import { suggestRecipeTags as suggestRecipeTagsAction } from '#lib/server/actions/recipes/suggest-recipe-tags.js';
import { updateRecipeDetails as updateRecipeDetailsAction } from '#lib/server/actions/recipes/update-recipe-details.js';
import { adminCommand, adminForm, adminQuery, userCanWrite } from '#lib/server/auth/permissions.js';
import * as recipeService from '#lib/server/services/recipe.service.js';
import { redirect } from '@sveltejs/kit';
import { recipeIdSchema } from '../schemas';
import { createRecipeSchema } from './create-recipe.schema';
import { deleteRecipeSchema } from './delete-recipe.schema';
import { getRecipeBySlugSchema } from './get-recipe-by-slug.schema';
import { importRecipeFromImageSchema } from './import-recipe-from-image.schema';
import { refreshRecipe } from './refresh-recipe';
import { setRecipePublishedSchema } from './set-recipe-published.schema';
import { updateRecipeDetailsSchema } from './update-recipe-details.schema';
import { updateRecipePortionsSchema } from './update-recipe-portions.schema';

export const getRecipesMetadata = query(async () => {
	return await recipeService.getRecipesMetadata();
});

export const getDraftRecipesMetadata = adminQuery(async () => {
	return await recipeService.getRecipesMetadata(undefined, undefined, { onlyDrafts: true });
});

export const getRecipeBySlug = query(getRecipeBySlugSchema, async (slug) => {
	return await recipeService.getRecipeBySlug(slug, { includeDrafts: userCanWrite() });
});

export const createRecipe = adminForm(createRecipeSchema, async (data) => {
	const recipe = await createRecipeAction(data);

	redirect(303, `/${recipe.slug}`);
});

export const updateRecipeDetails = adminForm(updateRecipeDetailsSchema, async (data) => {
	const { slug, previousSlug } = await updateRecipeDetailsAction(data);

	await getRecipeBySlug(slug).refresh();
	if (slug !== previousSlug) {
		redirect(303, `/${slug}`);
	}
});

export const deleteRecipe = adminForm(deleteRecipeSchema, async ({ recipeId }) => {
	await recipeService.deleteRecipe(recipeId);

	redirect(303, '/');
});

export const importRecipeFromImage = adminCommand(importRecipeFromImageSchema, async (image) => {
	const recipe = await importRecipeFromImageAction(image);

	await getDraftRecipesMetadata().refresh();

	return { slug: recipe.slug };
});

export const suggestRecipeTags = adminCommand(recipeIdSchema, suggestRecipeTagsAction);

export const updateRecipePortions = adminCommand(
	updateRecipePortionsSchema,
	async ({ recipeId, portions }) => {
		await recipeService.updateRecipe(recipeId, { portions });
		await refreshRecipe(recipeId);
	}
);

export const setRecipePublished = adminCommand(
	setRecipePublishedSchema,
	async ({ recipeId, published }) => {
		const recipe = await recipeService.setRecipePublished(recipeId, published);

		await getRecipeBySlug(recipe.slug).refresh();
		await getRecipesMetadata().refresh();
		await getDraftRecipesMetadata().refresh();
	}
);
