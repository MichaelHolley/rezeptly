import { z } from 'zod';
import { recipeIdSchema } from '../schemas';

export const updateInstructionsSchema = z.object({
	recipeId: recipeIdSchema,
	instructions: z.array(
		z.object({
			heading: z.string(),
			instructions: z.string(),
			timerMinutes: z.int().min(1).max(1440).optional()
		})
	)
});
