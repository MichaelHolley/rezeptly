import { COURSES } from '#lib/shared/course.js';
import { durationMinutesSchema } from '#lib/shared/duration.js';
import { tagCategoryEnum } from '#lib/server/db/schema.js';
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
	name: z.string().trim().min(1, 'Name is required').nonoptional(),
	description: z.string().trim().min(1, 'Description is required').nonoptional(),
	tagType: z.array(z.string()).optional().default([]),
	tagCuisine: z.array(z.string()).optional().default([]),
	tagNutrition: z.array(z.string()).optional().default([]),
	tagDiet: z.array(z.string()).optional().default([]),
	imageUrl: z.string().optional(),
	course: z.enum(COURSES).optional(),
	durationMinutes: durationMinutesSchema.optional()
});

export const ingredientNameSchema = z.string().trim().min(1, 'Name is required');
export const ingredientSectionNameSchema = z.string().trim().min(1, 'Section name is required');

export const tagNameSchema = z.string().trim().min(1, 'Name is required');
export const tagCategorySchema = z.enum(tagCategoryEnum.enumValues);
