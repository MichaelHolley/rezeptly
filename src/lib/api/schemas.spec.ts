import { describe, expect, expectTypeOf, it } from 'vitest';
import { z } from 'zod';
import { ingredientIdSchema, recipeIdSchema, tagIdSchema } from './schemas';

describe('id schemas', () => {
	it.each(['12', 12])('accepts %j', (id) => {
		expect(recipeIdSchema.parse(id)).toBe(12);
	});

	it.each(['', '   ', 'abc', NaN, '1.5', '-1', '0', '2147483648'])('rejects %j', (id) => {
		expect(recipeIdSchema.safeParse(id).success).toBe(false);
	});
});

/**
 * Brand checks are compile-time only, so they live outside `it()`: `pnpm check` enforces
 * them, while vitest would see a test that registers no assertion.
 */
expectTypeOf(recipeIdSchema.parse(1)).not.toEqualTypeOf(ingredientIdSchema.parse(1));
expectTypeOf(ingredientIdSchema.parse(1)).not.toEqualTypeOf(tagIdSchema.parse(1));
expectTypeOf(tagIdSchema.parse(1)).not.toEqualTypeOf(recipeIdSchema.parse(1));

expectTypeOf(1).toExtend<z.input<typeof recipeIdSchema>>();
expectTypeOf('1').toExtend<z.input<typeof recipeIdSchema>>();
