import type { z } from 'zod';
import { recipeDetailsSchema, recipeIdSchema } from '../schemas';

export const updateRecipeDetailsSchema = recipeDetailsSchema.extend({ recipeId: recipeIdSchema });

export type UpdateRecipeDetailsInput = z.output<typeof updateRecipeDetailsSchema>;
