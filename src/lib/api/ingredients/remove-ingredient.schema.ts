import { z } from 'zod';
import { ingredientIdSchema, recipeIdSchema } from '../schemas';

export const removeIngredientSchema = z.object({
	recipeId: recipeIdSchema,
	ingrId: ingredientIdSchema
});
