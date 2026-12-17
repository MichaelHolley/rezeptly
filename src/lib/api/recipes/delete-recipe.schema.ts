import { z } from 'zod';
import { recipeIdSchema } from '../schemas';

export const deleteRecipeSchema = z.object({ recipeId: recipeIdSchema });
