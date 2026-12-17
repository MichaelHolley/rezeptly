import { ingredientNames } from '#lib/shared/ingredients.js';
import { error } from '@sveltejs/kit';
import type { RecipeId } from '../../types';
import * as aiService from '../../services/ai.service';
import * as imageService from '../../services/image.service';
import * as recipeService from '../../services/recipe.service';

export const generateRecipeImage = async (recipeId: RecipeId) => {
	if (!aiService.imageGenerationEnabled()) {
		error(503, 'Recipe image generation is not configured', { code: 'CONFIGURATION_ERROR' });
	}

	const recipe = await recipeService.getRecipeById(recipeId, { includeDrafts: true });
	if (recipe.imageUrl) {
		error(409, 'Recipe already has an image', { code: 'VALIDATION_ERROR' });
	}

	const generated = await aiService.generateRecipeImage({
		name: recipe.name,
		description: recipe.description,
		course: recipe.course,
		ingredientNames: ingredientNames(recipe.ingredientGroups),
		instructionHeadings: recipe.instructions.flatMap(({ heading }) =>
			heading?.trim() ? [heading.trim()] : []
		)
	});
	const bytes = new Uint8Array(generated.bytes.byteLength);
	bytes.set(generated.bytes);
	const file = new File([bytes], `${recipe.slug}.${generated.mediaType.split('/')[1]}`, {
		type: generated.mediaType
	});
	const url = await imageService.uploadImage(file);
	const attached = await recipeService.attachRecipeImageIfMissing(recipeId, url);

	if (!attached) {
		await imageService.deleteImage(url);
		error(409, 'Recipe already has an image', { code: 'VALIDATION_ERROR' });
	}

	return { url, slug: recipe.slug };
};
