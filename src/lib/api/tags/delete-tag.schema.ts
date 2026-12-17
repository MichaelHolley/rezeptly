import { z } from 'zod';
import { tagIdSchema } from '../schemas';

export const deleteTagSchema = z.object({
	tagId: tagIdSchema,
	targetTagId: tagIdSchema.optional()
});
