import { z } from 'zod';
import { ingredientIdSchema, ingredientNameSchema, recipeIdSchema } from '../schemas';

export const editIngredientSchema = z.object({
	recipeId: recipeIdSchema,
	ingrId: ingredientIdSchema,
	name: ingredientNameSchema
});
