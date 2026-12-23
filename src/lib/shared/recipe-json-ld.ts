import type { RecipeWithDetails, Tag } from '#lib/server/types.js';
import { COURSE_LABELS } from './course';
import type { DurationBucket } from './duration';
import { ingredientNames } from './ingredients';

/** Stands for "3+ h", so it has no exact length to publish. */
const OPEN_ENDED_DURATION: DurationBucket = 180;

const totalTime = (minutes: number | null) =>
	minutes && minutes !== OPEN_ENDED_DURATION ? `PT${minutes}M` : undefined;

const recipeYield = (portions: number | null) =>
	portions ? `${portions} ${portions === 1 ? 'serving' : 'servings'}` : undefined;

const tagNames = (tags: Tag[]) => tags.map(({ name }) => name);

const nonEmpty = <T>(items: T[]) => (items.length > 0 ? items : undefined);

/** Script tag holding a schema.org Recipe. Escapes `<` so recipe text cannot close the tag. */
export function recipeJsonLdScript(recipe: RecipeWithDetails, url: string): string {
	const cuisines = recipe.tags.filter(({ category }) => category === 'cuisine');
	const otherTags = recipe.tags.filter(({ category }) => category !== 'cuisine');

	const jsonLd = {
		'@context': 'https://schema.org',
		'@type': 'Recipe',
		name: recipe.name,
		description: recipe.description || undefined,
		url,
		image: recipe.imageUrl || undefined,
		datePublished: recipe.publishedAt?.toISOString(),
		recipeYield: recipeYield(recipe.portions),
		totalTime: totalTime(recipe.durationMinutes),
		recipeCategory: recipe.course ? COURSE_LABELS[recipe.course] : undefined,
		recipeCuisine: nonEmpty(tagNames(cuisines)),
		keywords: tagNames(otherTags).join(', ') || undefined,
		recipeIngredient: nonEmpty(ingredientNames(recipe.ingredientGroups)),
		recipeInstructions: nonEmpty(
			recipe.instructions.map(({ heading, instructions }) => ({
				'@type': 'HowToStep',
				name: heading || undefined,
				text: instructions
			}))
		)
	};

	const json = JSON.stringify(jsonLd).replaceAll('<', '\\u003c');

	return `<script type="application/ld+json">${json}</script>`;
}
