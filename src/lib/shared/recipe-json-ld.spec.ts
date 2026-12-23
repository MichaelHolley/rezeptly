import type { Ingredient, Instruction, RecipeWithDetails, Tag } from '#lib/server/types.js';
import { describe, expect, it } from 'vitest';
import { recipeJsonLdScript } from './recipe-json-ld';

const url = 'https://example.com/pizza';

const ingredient = (id: number, name: string, sectionId: number | null = null): Ingredient => ({
	id,
	name,
	ingredientOrder: id,
	recipeId: 1,
	sectionId
});

const step = (id: number, heading: string | null, instructions: string): Instruction => ({
	id,
	heading,
	instructions,
	timerMinutes: null,
	stepOrder: id,
	recipeId: 1
});

const tag = (id: number, name: string, category: Tag['category']): Tag => ({
	id,
	name,
	slug: name.toLowerCase(),
	category
});

const emptyRecipe: RecipeWithDetails = {
	id: 1,
	name: 'Pizza',
	slug: 'pizza',
	description: null,
	imageUrl: null,
	course: null,
	durationMinutes: null,
	portions: null,
	createdAt: null,
	publishedAt: null,
	ingredientGroups: [{ id: null, heading: null, items: [] }],
	instructions: [],
	tags: []
};

const fullRecipe: RecipeWithDetails = {
	...emptyRecipe,
	description: 'Crispy',
	imageUrl: 'https://example.com/pizza.webp',
	course: 'main',
	durationMinutes: 45,
	portions: 4,
	createdAt: new Date('2026-01-01T00:00:00Z'),
	publishedAt: new Date('2026-01-02T00:00:00Z'),
	ingredientGroups: [
		{ id: null, heading: null, items: [ingredient(1, 'Salt')] },
		{ id: 20, heading: 'Sauce', items: [ingredient(2, 'Tomato', 20), ingredient(3, 'Basil', 20)] }
	],
	instructions: [step(1, 'Prepare', 'Roll out the dough.'), step(2, null, 'Bake.')],
	tags: [
		tag(1, 'Dinner', 'type'),
		tag(2, 'Italian', 'cuisine'),
		tag(3, 'High Protein', 'nutrition'),
		tag(4, 'Vegetarian', 'diet')
	]
};

const jsonText = (recipe: RecipeWithDetails) =>
	recipeJsonLdScript(recipe, url)
		.replace(/^<script type="application\/ld\+json">/, '')
		.replace(/<\/script>$/, '');

const parse = (recipe: RecipeWithDetails) => JSON.parse(jsonText(recipe));

describe('recipeJsonLdScript', () => {
	it('maps a full recipe', () => {
		expect(parse(fullRecipe)).toEqual({
			'@context': 'https://schema.org',
			'@type': 'Recipe',
			name: 'Pizza',
			description: 'Crispy',
			url,
			image: 'https://example.com/pizza.webp',
			datePublished: '2026-01-02T00:00:00.000Z',
			recipeYield: '4 servings',
			totalTime: 'PT45M',
			recipeCategory: 'Main Course',
			recipeCuisine: ['Italian'],
			keywords: 'Dinner, High Protein, Vegetarian',
			recipeIngredient: ['Salt', 'Tomato', 'Basil'],
			recipeInstructions: [
				{ '@type': 'HowToStep', name: 'Prepare', text: 'Roll out the dough.' },
				{ '@type': 'HowToStep', text: 'Bake.' }
			]
		});
	});

	it.each([
		['missing', emptyRecipe],
		['empty', { ...emptyRecipe, description: '', imageUrl: '' }]
	])('omits %s values', (_, recipe) => {
		expect(parse(recipe)).toEqual({
			'@context': 'https://schema.org',
			'@type': 'Recipe',
			name: 'Pizza',
			url
		});
	});

	it('omits totalTime for the open-ended 180 minute bucket', () => {
		expect(parse({ ...fullRecipe, durationMinutes: 180 })).not.toHaveProperty('totalTime');
	});

	it('escapes markup so it cannot close the script tag', () => {
		const name = '</script><script>alert(1)</script>';
		const recipe = { ...fullRecipe, name };

		expect(jsonText(recipe)).not.toContain('<');
		expect(parse(recipe).name).toBe(name);
	});
});
