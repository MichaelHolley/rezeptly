import { COURSES } from '#lib/shared/course.js';
import { durationMinutesSchema } from '#lib/shared/duration.js';
import { TAG_CATEGORIES } from '#lib/shared/tags.js';
import { z } from 'zod';

const idSchema = z
	.pipe(
		z.string(),
		z.transform((id) => Number(id))
	)
	.or(z.number())
	.pipe(z.int32().positive());

export const recipeIdSchema = idSchema.brand<'RecipeId'>();
export const ingredientIdSchema = idSchema.brand<'IngredientId'>();
export const ingredientSectionIdSchema = idSchema.brand<'IngredientSectionId'>();
export const tagIdSchema = idSchema.brand<'TagId'>();

export type RecipeId = z.output<typeof recipeIdSchema>;
export type IngredientId = z.output<typeof ingredientIdSchema>;
export type IngredientSectionId = z.output<typeof ingredientSectionIdSchema>;
export type TagId = z.output<typeof tagIdSchema>;

export const recipeDetailsSchema = z.object({
	name: z.string().trim().min(1, 'Name is required'),
	description: z.string().trim().min(1, 'Description is required'),
	tagType: z.array(z.string()).default([]),
	tagCuisine: z.array(z.string()).default([]),
	tagNutrition: z.array(z.string()).default([]),
	tagDiet: z.array(z.string()).default([]),
	course: z.enum(COURSES).optional(),
	durationMinutes: durationMinutesSchema.optional()
});

export const ingredientNameSchema = z.string().trim().min(1, 'Name is required');
export const ingredientSectionNameSchema = z.string().trim().min(1, 'Section name is required');

export const tagNameSchema = z.string().trim().min(1, 'Name is required');
export const tagCategorySchema = z.enum(TAG_CATEGORIES);
