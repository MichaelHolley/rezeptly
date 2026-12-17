import { z } from 'zod';
import { recipeIdSchema } from '../schemas';

export const setRecipePublishedSchema = z.object({
	recipeId: recipeIdSchema,
	published: z.boolean()
});
