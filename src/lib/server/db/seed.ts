import { sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/postgres-js';
import { stdin as input, stdout as output } from 'node:process';
import * as readline from 'node:readline/promises';
import postgres from 'postgres';
import slugify from 'slugify';
import type { RecipeCourse, TagInput } from '../types';
import {
	ingredientSections,
	ingredients,
	instructions,
	recipes,
	recipesToTags,
	tags
} from './schema';

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
	console.error('❌ DATABASE_URL is not set');
	process.exit(1);
}

const client = postgres(DATABASE_URL);
const db = drizzle(client, {
	schema: { recipes, ingredientSections, ingredients, instructions, tags, recipesToTags }
});

type SampleRecipe = {
	name: string;
	course: RecipeCourse;
	durationMinutes: number;
	portions: number;
	description: string;
	ingredientGroups: { heading: string | null; items: string[] }[];
	instructions: { heading: string; instructions: string }[];
	tags: TagInput[];
};

const sampleData: SampleRecipe[] = [
	{
		name: 'Classic Scrambled Eggs',
		course: 'main',
		durationMinutes: 15,
		portions: 2,
		description: 'Fluffy, creamy scrambled eggs perfect for breakfast',
		ingredientGroups: [
			{
				heading: null,
				items: [
					'4 large eggs',
					'2 tablespoons butter',
					'2 tablespoons milk',
					'Salt and pepper to taste'
				]
			}
		],
		instructions: [
			{
				heading: 'Prepare the Eggs',
				instructions:
					'Crack eggs into a bowl, add milk, salt, and pepper. Whisk until well combined.'
			},
			{
				heading: 'Heat the Pan',
				instructions: 'Heat butter in a non-stick pan over medium-low heat until melted.'
			},
			{
				heading: 'Cook the Eggs',
				instructions:
					'Pour in egg mixture and gently stir with a spatula until eggs are softly set, about 3-4 minutes.'
			},
			{
				heading: 'Serve',
				instructions: 'Remove from heat while still slightly creamy. Serve immediately.'
			}
		],
		tags: [
			{ name: 'Breakfast', category: 'type' },
			{ name: 'Vegetarian', category: 'diet' }
		]
	},
	{
		name: 'Homemade Margherita Pizza',
		course: 'main',
		durationMinutes: 45,
		portions: 4,
		description: 'Traditional Italian pizza with fresh mozzarella, basil, and tomato sauce',
		ingredientGroups: [
			{ heading: 'Dough', items: ['1 pound pizza dough', '2 tablespoons olive oil'] },
			{
				heading: 'Toppings',
				items: [
					'1 cup tomato sauce',
					'8 oz fresh mozzarella, sliced',
					'Fresh basil leaves',
					'Salt to taste'
				]
			}
		],
		instructions: [
			{
				heading: 'Prepare the Dough',
				instructions:
					'Preheat oven to 475°F (245°C). Roll out pizza dough on a floured surface to 12-inch circle.'
			},
			{
				heading: 'Prepare the Dough',
				instructions: 'Transfer dough to a pizza pan or baking sheet. Brush edges with olive oil.'
			},
			{
				heading: 'Add Toppings',
				instructions:
					'Spread tomato sauce evenly over dough, leaving a 1-inch border. Arrange mozzarella slices on top.'
			},
			{
				heading: 'Bake',
				instructions: 'Bake for 12-15 minutes until crust is golden and cheese is bubbly.'
			},
			{
				heading: 'Finish',
				instructions:
					'Remove from oven, top with fresh basil leaves, drizzle with olive oil, and serve.'
			}
		],
		tags: [
			{ name: 'Dinner', category: 'type' },
			{ name: 'Italian', category: 'cuisine' },
			{ name: 'Vegetarian', category: 'diet' }
		]
	},
	{
		name: 'Chicken Stir-Fry',
		course: 'main',
		durationMinutes: 30,
		portions: 4,
		description: 'Quick and healthy Asian-inspired chicken with colorful vegetables',
		ingredientGroups: [
			{
				heading: 'Sauce',
				items: ['3 tablespoons soy sauce', '1 tablespoon sesame oil', '1 teaspoon cornstarch']
			},
			{
				heading: 'Stir-Fry',
				items: [
					'1 lb boneless chicken breast, sliced',
					'2 cups mixed bell peppers, sliced',
					'1 cup broccoli florets',
					'3 cloves garlic, minced',
					'1 tablespoon ginger, grated',
					'2 tablespoons vegetable oil'
				]
			}
		],
		instructions: [
			{
				heading: 'Prepare the Sauce',
				instructions: 'Mix soy sauce, sesame oil, and cornstarch in a small bowl. Set aside.'
			},
			{
				heading: 'Heat the Wok',
				instructions: 'Heat vegetable oil in a wok or large pan over high heat.'
			},
			{
				heading: 'Cook the Chicken',
				instructions:
					'Add chicken and stir-fry for 4-5 minutes until cooked through. Remove and set aside.'
			},
			{
				heading: 'Cook Aromatics',
				instructions: 'Add garlic and ginger to the pan, stir-fry for 30 seconds until fragrant.'
			},
			{
				heading: 'Cook Vegetables',
				instructions: 'Add vegetables and stir-fry for 3-4 minutes until crisp-tender.'
			},
			{
				heading: 'Combine and Finish',
				instructions:
					'Return chicken to pan, add sauce mixture, and toss everything together for 1-2 minutes.'
			}
		],
		tags: [
			{ name: 'Dinner', category: 'type' },
			{ name: 'Asian', category: 'cuisine' },
			{ name: 'High Protein', category: 'nutrition' }
		]
	},
	{
		name: 'Classic Chocolate Chip Cookies',
		course: 'dessert',
		durationMinutes: 30,
		portions: 24,
		description: 'Soft and chewy cookies loaded with chocolate chips',
		ingredientGroups: [
			{
				heading: 'Dry Ingredients',
				items: ['2 1/4 cups all-purpose flour', '1 teaspoon baking soda', '1 teaspoon salt']
			},
			{
				heading: 'Wet Ingredients',
				items: [
					'1 cup butter, softened',
					'3/4 cup granulated sugar',
					'3/4 cup brown sugar',
					'2 large eggs',
					'2 teaspoons vanilla extract'
				]
			},
			{ heading: 'Mix-Ins', items: ['2 cups chocolate chips'] }
		],
		instructions: [
			{
				heading: 'Prepare Dry Ingredients',
				instructions: 'Preheat oven to 375°F (190°C). Mix flour, baking soda, and salt in a bowl.'
			},
			{
				heading: 'Cream Butter and Sugar',
				instructions: 'In another bowl, cream together butter and both sugars until fluffy.'
			},
			{
				heading: 'Add Wet Ingredients',
				instructions: 'Beat in eggs and vanilla extract.'
			},
			{
				heading: 'Combine and Add Chips',
				instructions: 'Gradually stir in flour mixture, then fold in chocolate chips.'
			},
			{
				heading: 'Shape the Cookies',
				instructions: 'Drop rounded tablespoons of dough onto ungreased baking sheets.'
			},
			{
				heading: 'Bake',
				instructions:
					'Bake for 9-11 minutes until golden brown. Cool on baking sheet for 2 minutes.'
			}
		],
		tags: [
			{ name: 'Dessert', category: 'type' },
			{ name: 'Vegetarian', category: 'diet' }
		]
	},
	{
		name: 'Greek Salad',
		course: 'appetizer',
		durationMinutes: 15,
		portions: 2,
		description: 'Fresh Mediterranean salad with feta cheese and olives',
		ingredientGroups: [
			{
				heading: 'Salad',
				items: [
					'4 cups romaine lettuce, chopped',
					'2 large tomatoes, diced',
					'1 cucumber, sliced',
					'1 red onion, thinly sliced',
					'1 cup kalamata olives',
					'1 cup feta cheese, crumbled'
				]
			},
			{
				heading: 'Dressing',
				items: [
					'1/4 cup olive oil',
					'2 tablespoons red wine vinegar',
					'1 teaspoon dried oregano',
					'Salt and pepper to taste'
				]
			}
		],
		instructions: [
			{
				heading: 'Prepare Vegetables',
				instructions: 'In a large bowl, combine lettuce, tomatoes, cucumber, onion, and olives.'
			},
			{
				heading: 'Make Dressing',
				instructions:
					'In a small bowl, whisk together olive oil, vinegar, oregano, salt, and pepper.'
			},
			{
				heading: 'Dress the Salad',
				instructions: 'Pour dressing over salad and toss to combine.'
			},
			{
				heading: 'Add Feta and Serve',
				instructions: 'Top with crumbled feta cheese and serve immediately.'
			}
		],
		tags: [
			{ name: 'Salad', category: 'type' },
			{ name: 'Greek', category: 'cuisine' },
			{ name: 'Vegetarian', category: 'diet' },
			{ name: 'Low Calorie', category: 'nutrition' }
		]
	},
	{
		name: 'Beef Tacos',
		course: 'main',
		durationMinutes: 30,
		portions: 4,
		description: 'Flavorful Mexican-style tacos with seasoned ground beef',
		ingredientGroups: [
			{
				heading: 'Beef Filling',
				items: [
					'1 lb ground beef',
					'1 onion, diced',
					'2 cloves garlic, minced',
					'2 tablespoons taco seasoning',
					'1/2 cup water'
				]
			},
			{
				heading: 'For Assembly',
				items: [
					'8 taco shells',
					'1 cup shredded lettuce',
					'1 cup shredded cheddar cheese',
					'1 tomato, diced',
					'Sour cream and salsa for serving'
				]
			}
		],
		instructions: [
			{
				heading: 'Brown the Beef',
				instructions:
					'Brown ground beef in a large skillet over medium-high heat. Drain excess fat.'
			},
			{
				heading: 'Cook Aromatics',
				instructions: 'Add onion and garlic, cook for 3-4 minutes until softened.'
			},
			{
				heading: 'Season and Simmer',
				instructions: 'Stir in taco seasoning and water. Simmer for 5 minutes until thickened.'
			},
			{
				heading: 'Prepare Shells',
				instructions: 'Warm taco shells according to package directions.'
			},
			{
				heading: 'Assemble Tacos',
				instructions:
					'Fill shells with beef mixture and top with lettuce, cheese, tomato, sour cream, and salsa.'
			}
		],
		tags: [
			{ name: 'Dinner', category: 'type' },
			{ name: 'Mexican', category: 'cuisine' }
		]
	},
	{
		name: 'Blueberry Pancakes',
		course: 'main',
		durationMinutes: 15,
		portions: 4,
		description: 'Fluffy buttermilk pancakes studded with fresh blueberries',
		ingredientGroups: [
			{
				heading: 'Dry Ingredients',
				items: [
					'2 cups all-purpose flour',
					'2 tablespoons sugar',
					'2 teaspoons baking powder',
					'1 teaspoon baking soda',
					'1/2 teaspoon salt'
				]
			},
			{
				heading: 'Wet Ingredients',
				items: ['2 cups buttermilk', '2 large eggs', '1/4 cup melted butter']
			},
			{
				heading: 'To Finish',
				items: ['1 cup fresh blueberries', 'Maple syrup for serving']
			}
		],
		instructions: [
			{
				heading: 'Mix Dry Ingredients',
				instructions:
					'Whisk together flour, sugar, baking powder, baking soda, and salt in a large bowl.'
			},
			{
				heading: 'Mix Wet Ingredients',
				instructions: 'In another bowl, whisk together buttermilk, eggs, and melted butter.'
			},
			{
				heading: 'Combine',
				instructions:
					'Pour wet ingredients into dry ingredients and stir until just combined (batter will be lumpy).'
			},
			{
				heading: 'Add Blueberries',
				instructions: 'Gently fold in blueberries.'
			},
			{
				heading: 'Cook Pancakes',
				instructions: 'Heat griddle over medium heat. Pour 1/4 cup batter for each pancake.'
			},
			{
				heading: 'Flip and Finish',
				instructions:
					'Cook until bubbles form on surface and edges look dry, then flip and cook until golden.'
			}
		],
		tags: [
			{ name: 'Breakfast', category: 'type' },
			{ name: 'Vegetarian', category: 'diet' }
		]
	},
	{
		name: 'Caprese Salad',
		course: 'appetizer',
		durationMinutes: 15,
		portions: 2,
		description: 'Simple Italian salad with tomatoes, mozzarella, and basil',
		ingredientGroups: [
			{
				heading: null,
				items: [
					'4 large ripe tomatoes, sliced',
					'1 lb fresh mozzarella, sliced',
					'Fresh basil leaves',
					'1/4 cup extra virgin olive oil',
					'2 tablespoons balsamic vinegar',
					'Salt and pepper to taste'
				]
			}
		],
		instructions: [
			{
				heading: 'Arrange Tomatoes and Mozzarella',
				instructions: 'Arrange alternating slices of tomato and mozzarella on a serving platter.'
			},
			{
				heading: 'Add Basil',
				instructions: 'Tuck basil leaves between the slices.'
			},
			{
				heading: 'Drizzle Dressing',
				instructions: 'Drizzle with olive oil and balsamic vinegar.'
			},
			{
				heading: 'Season and Serve',
				instructions: 'Season with salt and pepper. Serve at room temperature.'
			}
		],
		tags: [
			{ name: 'Salad', category: 'type' },
			{ name: 'Italian', category: 'cuisine' },
			{ name: 'Vegetarian', category: 'diet' }
		]
	}
];

const toSlug = (name: string) => slugify(name, { lower: true, strict: true });
const tagKey = (slug: string, category: string) => `${slug}::${category}`;

async function clearDatabase() {
	console.log('🗑️  Clearing database...');

	await db.transaction(async (tx) => {
		await tx.delete(recipesToTags);
		await tx.delete(ingredients);
		await tx.delete(ingredientSections);
		await tx.delete(instructions);
		await tx.delete(recipes);
		await tx.delete(tags);

		await tx.execute(sql`ALTER SEQUENCE recipes_id_seq RESTART WITH 1`);
		await tx.execute(sql`ALTER SEQUENCE ingredient_sections_id_seq RESTART WITH 1`);
		await tx.execute(sql`ALTER SEQUENCE ingredients_id_seq RESTART WITH 1`);
		await tx.execute(sql`ALTER SEQUENCE instructions_id_seq RESTART WITH 1`);
		await tx.execute(sql`ALTER SEQUENCE tags_id_seq RESTART WITH 1`);
	});

	console.log('✅ Database cleared successfully!\n');
}

async function seed() {
	console.log('🌱 Starting database seed...');
	let createdCount = 0;

	await db.transaction(async (tx) => {
		await tx
			.insert(tags)
			.values(sampleData.flatMap((r) => r.tags).map((tag) => ({ ...tag, slug: toSlug(tag.name) })))
			.onConflictDoNothing();

		const allTags = await tx.select().from(tags);
		const tagIds = new Map(allTags.map((tag) => [tagKey(tag.slug, tag.category), tag.id]));

		for (const [index, sample] of sampleData.entries()) {
			// The last sample stays a draft so the drafts view has something to show
			const isDraft = index === sampleData.length - 1;

			const [recipe] = await tx
				.insert(recipes)
				.values({
					name: sample.name,
					slug: toSlug(sample.name),
					description: sample.description,
					course: sample.course,
					durationMinutes: sample.durationMinutes,
					portions: sample.portions,
					publishedAt: isDraft ? null : new Date()
				})
				.onConflictDoNothing({ target: recipes.slug })
				.returning();

			if (!recipe) {
				console.log(`   ℹ Recipe already exists: ${sample.name}`);
				continue;
			}

			let sectionOrder = 0;
			for (const group of sample.ingredientGroups) {
				let sectionId: number | null = null;
				if (group.heading !== null) {
					sectionOrder += 1;
					const [section] = await tx
						.insert(ingredientSections)
						.values({ name: group.heading, sectionOrder, recipeId: recipe.id })
						.returning({ id: ingredientSections.id });
					sectionId = section.id;
				}

				await tx.insert(ingredients).values(
					group.items.map((name, index) => ({
						name,
						ingredientOrder: index + 1,
						sectionId,
						recipeId: recipe.id
					}))
				);
			}

			await tx.insert(instructions).values(
				sample.instructions.map((step, index) => ({
					...step,
					stepOrder: index + 1,
					recipeId: recipe.id
				}))
			);

			await tx.insert(recipesToTags).values(
				sample.tags.map((tag) => ({
					recipeId: recipe.id,
					tagId: tagIds.get(tagKey(toSlug(tag.name), tag.category))!
				}))
			);

			createdCount += 1;
			console.log(`   ✓ Created recipe: ${recipe.name}${isDraft ? ' (draft)' : ''}`);
		}
	});

	console.log('\n✅ Database seeded successfully!');
	console.log(`📊 Created ${createdCount} recipes with ingredients, instructions, and tags`);
}

async function showMenu(): Promise<string> {
	const rl = readline.createInterface({ input, output });

	console.log('\n╔════════════════════════════════════════╗');
	console.log('║     rezeptly Database Seed Menu        ║');
	console.log('╚════════════════════════════════════════╝\n');
	console.log('Please select an option:\n');
	console.log('  1. Seed database (keep existing data)');
	console.log('  2. Clear database and seed with fresh data');
	console.log('  3. Clear database only (no seeding)');
	console.log('  4. Exit\n');

	const answer = await rl.question('Enter your choice (1-4): ');
	rl.close();

	return answer.trim();
}

async function main() {
	const args = process.argv.slice(2);
	const hasFlags =
		args.includes('--clear') ||
		args.includes('-c') ||
		args.includes('--seed') ||
		args.includes('-s');

	try {
		if (hasFlags) {
			const shouldClear = args.includes('--clear') || args.includes('-c');
			const shouldSeed = args.includes('--seed') || args.includes('-s') || !shouldClear;

			if (shouldClear) {
				await clearDatabase();
			}
			if (shouldSeed) {
				await seed();
			}
		} else {
			const choice = await showMenu();

			switch (choice) {
				case '1':
					await seed();
					break;
				case '2':
					await clearDatabase();
					await seed();
					break;
				case '3':
					await clearDatabase();
					console.log('✅ Database cleared. Exiting without seeding.');
					break;
				case '4':
					console.log('👋 Exiting without changes.');
					break;
				default:
					console.log('❌ Invalid choice. Exiting.');
					process.exit(1);
			}
		}
	} catch (error) {
		console.error('❌ Fatal error:', error);
		process.exit(1);
	} finally {
		await client.end();
		process.exit(0);
	}
}

main();
