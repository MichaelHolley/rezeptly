import { z } from 'zod';
import { tagCategorySchema, tagNameSchema } from '../schemas';

export const createTagSchema = z.object({ name: tagNameSchema, category: tagCategorySchema });
