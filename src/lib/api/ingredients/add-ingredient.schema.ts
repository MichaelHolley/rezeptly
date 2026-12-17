import { z } from 'zod';
import { ingredientNameSchema, ingredientSectionIdSchema, recipeIdSchema } from '../schemas';

export const addIngredientSchema = z.object({
	recipeId: recipeIdSchema,
	name: ingredientNameSchema,
	sectionId: ingredientSectionIdSchema.optional()
});
