import { error } from '@sveltejs/kit';
import * as aiService from '../../services/ai.service';
import * as imageService from '../../services/image.service';
import * as recipeService from '../../services/recipe.service';
import * as tagService from '../../services/tag.service';
import { buildRecipeInput } from '../../services/util/build-recipe-input';

export const importRecipeFromImage = async (image: File) => {
	imageService.validateImageFile(image);

	const existingTags = await tagService.getAllTags();
	const extracted = await aiService.extractRecipeFromImage(image, existingTags);

	if (!extracted.isRecipe) {
		error(422, 'This image does not look like a recipe. Nothing was imported.', {
			code: 'VALIDATION_ERROR'
		});
	}

	const input = buildRecipeInput(extracted, existingTags);

	if (!input.name) {
		error(422, 'Could not determine a recipe name from this image. Nothing was imported.', {
			code: 'VALIDATION_ERROR'
		});
	}

	return recipeService.createRecipe({ ...input, imageUrl: null });
};
