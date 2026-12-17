import { PUBLIC_UPLOAD_MAX_BYTES } from '$app/env/public';
import { z } from 'zod';
import { recipeIdSchema } from '../schemas';

export const uploadRecipeImageSchema = z.object({
	recipeId: recipeIdSchema,
	file: z.instanceof(File).refine((f) => f.size <= PUBLIC_UPLOAD_MAX_BYTES, {
		message: 'File is too large.'
	})
});
