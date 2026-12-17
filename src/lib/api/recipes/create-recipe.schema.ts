import { z } from 'zod';
import { recipeDetailsSchema } from '../schemas';

export const createRecipeSchema = recipeDetailsSchema.extend({
	importImage: z.instanceof(File).optional()
});

export type CreateRecipeInput = z.output<typeof createRecipeSchema>;
