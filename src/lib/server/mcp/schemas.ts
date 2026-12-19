import { COURSES } from '#lib/shared/course.js';
import { TAG_CATEGORIES } from '#lib/shared/tags.js';
import { z } from 'zod';
import type { TagCategory } from '../types';

export const tagSchema = z.object({
	name: z.string(),
	slug: z.string(),
	category: z.enum(TAG_CATEGORIES as [TagCategory, ...TagCategory[]])
});

export const recipeSummarySchema = z.object({
	slug: z.string(),
	name: z.string(),
	description: z.string().nullable(),
	imageUrl: z.string().nullable(),
	course: z.enum(COURSES).nullable(),
	durationMinutes: z.number().nullable(),
	portions: z.number().nullable(),
	createdAt: z.string().nullable(),
	tags: z.array(tagSchema)
});

export const recipeDetailSchema = recipeSummarySchema.extend({
	url: z.string(),
	ingredients: z.array(
		z.object({
			heading: z.string().nullable(),
			items: z.array(z.string())
		})
	),
	instructions: z.array(
		z.object({
			heading: z.string().nullable(),
			instructions: z.string(),
			timerMinutes: z.number().nullable(),
			stepOrder: z.number()
		})
	)
});
