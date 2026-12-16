import { z } from 'zod';
import { ingredientIdSchema, ingredientSectionIdSchema, recipeIdSchema } from '../schemas';

export const reorderIngredientHierarchySchema = z.object({
	recipeId: recipeIdSchema,
	ungroupedIngredientIds: z.array(ingredientIdSchema),
	sections: z.array(
		z.object({
			sectionId: ingredientSectionIdSchema,
			ingredientIds: z.array(ingredientIdSchema)
		})
	)
});
