import { z } from 'zod';
import { recipeIdSchema } from '../schemas';

export const updateRecipePortionsSchema = z.object({
	recipeId: recipeIdSchema,
	portions: z.int().min(1).max(99).nullable()
});
