import { COURSES } from '#lib/shared/course.js';
import { relations } from 'drizzle-orm';
import {
	index,
	integer,
	pgEnum,
	pgTable,
	primaryKey,
	serial,
	text,
	timestamp,
	unique
} from 'drizzle-orm/pg-core';

export const tagCategoryEnum = pgEnum('tag_category', ['type', 'cuisine', 'nutrition', 'diet']);

export const recipeCourseEnum = pgEnum('recipe_course', COURSES);

export const recipes = pgTable('recipes', {
	id: serial('id').primaryKey(),
	name: text('name').notNull(),
	slug: text('slug').notNull().unique(),
	description: text('description'),
	imageUrl: text('image_url'),
	course: recipeCourseEnum('course'),
	durationMinutes: integer('duration_minutes'),
	portions: integer('portions'),
	createdAt: timestamp('created_at').defaultNow(),
	publishedAt: timestamp('published_at')
});

export const recipesRelations = relations(recipes, ({ many }) => ({
	ingredients: many(ingredients),
	ingredientSections: many(ingredientSections),
	instructions: many(instructions),
	tags: many(recipesToTags)
}));

export const ingredientSections = pgTable(
	'ingredient_sections',
	{
		id: serial('id').primaryKey(),
		name: text('name').notNull(),
		sectionOrder: integer('section_order').notNull(),
		recipeId: integer('recipe_id')
			.notNull()
			.references(() => recipes.id, { onDelete: 'cascade' })
	},
	(t) => [index('ingredient_sections_recipe_order_idx').on(t.recipeId, t.sectionOrder)]
);

export const ingredients = pgTable(
	'ingredients',
	{
		id: serial('id').primaryKey(),
		name: text('name').notNull(),
		ingredientOrder: integer('ingredient_order').notNull(),
		sectionId: integer('section_id').references(() => ingredientSections.id, {
			onDelete: 'set null'
		}),
		recipeId: integer('recipe_id')
			.notNull()
			.references(() => recipes.id, { onDelete: 'cascade' })
	},
	(t) => [
		index('ingredients_recipe_section_order_idx').on(t.recipeId, t.sectionId, t.ingredientOrder)
	]
);

export const ingredientsRelations = relations(ingredients, ({ one }) => ({
	recipe: one(recipes, {
		fields: [ingredients.recipeId],
		references: [recipes.id]
	}),
	section: one(ingredientSections, {
		fields: [ingredients.sectionId],
		references: [ingredientSections.id]
	})
}));

export const ingredientSectionsRelations = relations(ingredientSections, ({ one, many }) => ({
	recipe: one(recipes, {
		fields: [ingredientSections.recipeId],
		references: [recipes.id]
	}),
	ingredients: many(ingredients)
}));

export const instructions = pgTable(
	'instructions',
	{
		id: serial('id').primaryKey(),
		heading: text('heading'),
		instructions: text('instructions').notNull(),
		timerMinutes: integer('timer_minutes'),
		stepOrder: integer('step_order').notNull(),
		recipeId: integer('recipe_id')
			.notNull()
			.references(() => recipes.id, { onDelete: 'cascade' })
	},
	(t) => [index('instructions_recipe_id_idx').on(t.recipeId)]
);

export const instructionsRelations = relations(instructions, ({ one }) => ({
	recipe: one(recipes, {
		fields: [instructions.recipeId],
		references: [recipes.id]
	})
}));

export const tags = pgTable(
	'tags',
	{
		id: serial('id').primaryKey(),
		name: text('name').notNull(),
		slug: text('slug').notNull(),
		category: tagCategoryEnum('category').notNull()
	},
	(t) => [
		index('tags_slug_idx').on(t.slug),
		unique('tags_slug_category_unique').on(t.slug, t.category)
	]
);

export const tagsRelations = relations(tags, ({ many }) => ({
	recipesToTags: many(recipesToTags)
}));

export const recipesToTags = pgTable(
	'recipes_to_tags',
	{
		recipeId: integer('recipe_id')
			.notNull()
			.references(() => recipes.id, { onDelete: 'cascade' }),
		tagId: integer('tag_id')
			.notNull()
			.references(() => tags.id)
	},
	(t) => [
		primaryKey({ columns: [t.recipeId, t.tagId] }),
		index('recipes_to_tags_tag_id_idx').on(t.tagId)
	]
);

export const recipesToTagsRelations = relations(recipesToTags, ({ one }) => ({
	recipe: one(recipes, {
		fields: [recipesToTags.recipeId],
		references: [recipes.id]
	}),
	tag: one(tags, {
		fields: [recipesToTags.tagId],
		references: [tags.id]
	})
}));
