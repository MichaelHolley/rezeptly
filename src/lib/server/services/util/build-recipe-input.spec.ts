import { describe, expect, it } from 'vitest';
import { buildRecipeInput } from './build-recipe-input';
import type { ExtractedRecipeData } from '../ai.service';
import type { Tag } from '../../types';

const emptyExtraction = (): ExtractedRecipeData => ({
	isRecipe: true,
	name: '',
	description: '',
	course: null,
	durationMinutes: null,
	portions: null,
	tags: [],
	ingredients: [],
	instructions: []
});

const tag = (id: number, name: string, slug: string, category: Tag['category']): Tag => ({
	id,
	name,
	slug,
	category
});

describe('buildRecipeInput', () => {
	it('trims the name and description', () => {
		const result = buildRecipeInput(
			{ ...emptyExtraction(), name: '  Pasta  ', description: '  Tasty  ' },
			[]
		);

		expect(result).toMatchObject({ name: 'Pasta', description: 'Tasty' });
	});

	it('maps a blank description to null', () => {
		const result = buildRecipeInput({ ...emptyExtraction(), description: '   ' }, []);

		expect(result.description).toBeNull();
	});

	it.each([
		[7, 5],
		[45, 45],
		[200, 180],
		[null, null]
	])('snaps a duration of %s minutes to %s', (durationMinutes, expected) => {
		const result = buildRecipeInput({ ...emptyExtraction(), durationMinutes }, []);

		expect(result.durationMinutes).toBe(expected);
	});

	it.each([
		[1, 1],
		[99, 99],
		[0, null],
		[100, null],
		[1.5, null],
		[null, null]
	])('normalizes %s portions to %s', (portions, expected) => {
		const result = buildRecipeInput({ ...emptyExtraction(), portions }, []);

		expect(result.portions).toBe(expected);
	});

	describe('ingredients', () => {
		it.each([
			[
				'should preserve headings and order while dropping blank ingredients',
				[{ heading: '  Sauce  ', items: ['  150g Mehl  ', '   ', 'Salz'] }],
				[
					{ heading: null, items: [] },
					{ heading: 'Sauce', items: ['150g Mehl', 'Salz'] }
				]
			],
			[
				'should merge ungrouped items into the first group',
				[
					{ heading: 'Sauce', items: ['Tomato'] },
					{ heading: null, items: ['Salt'] },
					{ heading: null, items: ['Pepper'] }
				],
				[
					{ heading: null, items: ['Salt', 'Pepper'] },
					{ heading: 'Sauce', items: ['Tomato'] }
				]
			]
		])('%s', (_, ingredients, expected) => {
			expect(buildRecipeInput({ ...emptyExtraction(), ingredients }, []).ingredientGroups).toEqual(
				expected
			);
		});
	});

	describe('instructions', () => {
		it('should drop sections with blank instructions and renumber stepOrder', () => {
			const result = buildRecipeInput(
				{
					...emptyExtraction(),
					instructions: [
						{ heading: 'Prep', instructions: '  Chop onions  ', timerMinutes: null },
						{ heading: 'Ignore', instructions: '   ', timerMinutes: null },
						{ heading: '  ', instructions: 'Cook', timerMinutes: null }
					]
				},
				[]
			);
			expect(result.instructions).toEqual([
				{ heading: 'Prep', instructions: 'Chop onions', timerMinutes: null, stepOrder: 1 },
				{ heading: null, instructions: 'Cook', timerMinutes: null, stepOrder: 2 }
			]);
		});

		it.each([
			[15, 15],
			[7.6, 8],
			[1440, 1440],
			[0, null],
			[-5, null],
			[1441, null],
			[null, null]
		])('should normalize a timer of %s minutes to %s', (timerMinutes, expected) => {
			const result = buildRecipeInput(
				{
					...emptyExtraction(),
					instructions: [{ heading: 'Bake', instructions: 'Bake the cake', timerMinutes }]
				},
				[]
			);
			expect(result.instructions[0].timerMinutes).toBe(expected);
		});
	});

	describe('tags', () => {
		const existing: Tag[] = [
			tag(1, 'Dinner', 'dinner', 'type'),
			tag(2, 'Italian', 'italian', 'cuisine')
		];

		it('should adopt the stored name for a matched proposal', () => {
			const result = buildRecipeInput(
				{ ...emptyExtraction(), tags: [{ name: 'dinner', category: 'type' }] },
				existing
			);
			expect(result.tags).toEqual([{ name: 'Dinner', category: 'type' }]);
		});

		it('should drop proposals with no matching slug + category', () => {
			const result = buildRecipeInput(
				{
					...emptyExtraction(),
					tags: [
						{ name: 'dinner', category: 'cuisine' },
						{ name: 'Unknown', category: 'type' }
					]
				},
				existing
			);
			expect(result.tags).toEqual([]);
		});

		it('should drop proposals whose name yields no slug', () => {
			const result = buildRecipeInput(
				{ ...emptyExtraction(), tags: [{ name: '!!!', category: 'type' }] },
				existing
			);
			expect(result.tags).toEqual([]);
		});
	});
});
