import { z } from 'zod';
import { ingredientSectionIdSchema, ingredientSectionNameSchema, recipeIdSchema } from '../schemas';

export const renameIngredientSectionSchema = z.object({
	recipeId: recipeIdSchema,
	sectionId: ingredientSectionIdSchema,
	name: ingredientSectionNameSchema
});
