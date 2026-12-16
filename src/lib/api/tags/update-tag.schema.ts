import { z } from 'zod';
import { tagCategorySchema, tagIdSchema, tagNameSchema } from '../schemas';

export const updateTagSchema = z.object({
	tagId: tagIdSchema,
	name: tagNameSchema,
	category: tagCategorySchema
});
