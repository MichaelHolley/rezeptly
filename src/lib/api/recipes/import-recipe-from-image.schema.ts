import { z } from 'zod';

export const importRecipeFromImageSchema = z.instanceof(File);
