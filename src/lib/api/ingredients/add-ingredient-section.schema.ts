import { z } from 'zod';
import { ingredientSectionNameSchema, recipeIdSchema } from '../schemas';

export const addIngredientSectionSchema = z.object({
	recipeId: recipeIdSchema,
	name: ingredientSectionNameSchema
});
