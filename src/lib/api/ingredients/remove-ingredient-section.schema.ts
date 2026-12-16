import { z } from 'zod';
import { ingredientSectionIdSchema, recipeIdSchema } from '../schemas';

export const removeIngredientSectionSchema = z.object({
	recipeId: recipeIdSchema,
	sectionId: ingredientSectionIdSchema
});
