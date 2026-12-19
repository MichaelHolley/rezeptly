import type { z } from 'zod';
import type { RecipeMetadata, RecipeWithDetails, Tag } from '../types';
import type { recipeDetailSchema, recipeSummarySchema } from './schemas';
import { ingredientNameGroups, nonEmptyGroups } from '#lib/shared/ingredients.js';

/** Internal row ids are omitted; `slug` is the public handle for a recipe. */
export const serializeSummary = (recipe: RecipeMetadata): z.infer<typeof recipeSummarySchema> => ({
	slug: recipe.slug,
	name: recipe.name,
	description: recipe.description,
	imageUrl: recipe.imageUrl,
	course: recipe.course,
	durationMinutes: recipe.durationMinutes,
	portions: recipe.portions,
	createdAt: recipe.createdAt?.toISOString() ?? null,
	tags: recipe.tags.map((t: Tag) => ({ name: t.name, slug: t.slug, category: t.category }))
});

export const serializeDetail = (
	recipe: RecipeWithDetails,
	baseUrl: string
): z.infer<typeof recipeDetailSchema> => ({
	...serializeSummary(recipe),
	url: `${baseUrl}/${recipe.slug}`,
	ingredients: nonEmptyGroups(ingredientNameGroups(recipe.ingredientGroups)),
	instructions: recipe.instructions.map((i) => ({
		heading: i.heading,
		instructions: i.instructions,
		timerMinutes: i.timerMinutes,
		stepOrder: i.stepOrder
	}))
});
