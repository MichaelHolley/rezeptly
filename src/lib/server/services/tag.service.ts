import { error } from '@sveltejs/kit';
import { and, asc, count, eq, ne, or, sql } from 'drizzle-orm';
import { db, type Tx } from '../db';
import { recipesToTags, tags } from '../db/schema';
import type { Tag, TagCategory, TagId, TagInput } from '../types';
import { generateSlug } from './util/generate-slug';

export type TagWithUsage = Tag & { recipeCount: number };

const tagKey = ({ category, slug }: { category: TagCategory; slug: string }) =>
	`${category}::${slug}`;

/** Creates the missing tags and returns all of them in input order; an existing tag keeps its stored name. */
export async function upsertTags(tx: Tx, inputs: TagInput[]): Promise<Tag[]> {
	const wanted = new Map<string, TagInput & { slug: string }>();
	for (const input of inputs) {
		const name = input.name.trim();
		const slug = generateSlug(name);
		if (!slug) continue;

		const tag = { name, slug, category: input.category };
		wanted.set(tagKey(tag), tag);
	}

	const values = [...wanted.values()];
	if (!values.length) return [];

	await tx.insert(tags).values(values).onConflictDoNothing();

	const rows = await tx
		.select()
		.from(tags)
		.where(or(...values.map((t) => and(eq(tags.slug, t.slug), eq(tags.category, t.category)))));

	const keys = [...wanted.keys()];
	return rows.sort((a, b) => keys.indexOf(tagKey(a)) - keys.indexOf(tagKey(b)));
}

export const getAllTags = async (): Promise<Tag[]> => {
	return await db.query.tags.findMany({
		orderBy: (tags, { asc }) => [asc(tags.category), asc(tags.name)]
	});
};

export const getAllActiveTags = async (): Promise<Tag[]> => {
	const result = await db.query.tags.findMany({
		where: (tags, { exists }) =>
			exists(db.select().from(recipesToTags).where(eq(recipesToTags.tagId, tags.id))),
		orderBy: (tags, { asc }) => [asc(tags.category), asc(tags.name)]
	});
	return result;
};

export const getAllTagsWithUsage = async (): Promise<TagWithUsage[]> => {
	const rows = await db
		.select({
			id: tags.id,
			name: tags.name,
			slug: tags.slug,
			category: tags.category,
			recipeCount: count(recipesToTags.recipeId)
		})
		.from(tags)
		.leftJoin(recipesToTags, eq(recipesToTags.tagId, tags.id))
		.groupBy(tags.id)
		.orderBy(asc(tags.category), asc(tags.name));

	return rows;
};

const resolveSlug = async (input: TagInput, excludeTagId?: TagId): Promise<string> => {
	const name = input.name.trim();
	const slug = generateSlug(name);

	if (!slug) {
		error(400, 'Tag name must contain at least one letter or number', { code: 'VALIDATION_ERROR' });
	}

	const conflict = await db.query.tags.findFirst({
		where: excludeTagId
			? and(eq(tags.slug, slug), eq(tags.category, input.category), ne(tags.id, excludeTagId))
			: and(eq(tags.slug, slug), eq(tags.category, input.category))
	});

	if (conflict) {
		error(409, `A "${input.category}" tag named "${conflict.name}" already exists`, {
			code: 'VALIDATION_ERROR'
		});
	}

	return slug;
};

export const createTag = async (input: TagInput): Promise<void> => {
	const slug = await resolveSlug(input);

	await db.insert(tags).values({ name: input.name.trim(), slug, category: input.category });
};

export const updateTag = async (id: TagId, input: TagInput): Promise<void> => {
	const slug = await resolveSlug(input, id);

	const [updatedTag] = await db
		.update(tags)
		.set({ name: input.name.trim(), slug, category: input.category })
		.where(eq(tags.id, id))
		.returning({ id: tags.id });

	if (!updatedTag) {
		error(404, `Tag with ID ${id} not found`, { code: 'NOT_FOUND' });
	}
};

export const deleteTag = async (id: TagId, targetTagId?: TagId): Promise<void> => {
	if (targetTagId === id) {
		error(400, 'A tag cannot be migrated to itself', { code: 'VALIDATION_ERROR' });
	}

	await db.transaction(async (tx) => {
		if (targetTagId !== undefined) {
			const target = await tx.query.tags.findFirst({ where: eq(tags.id, targetTagId) });

			if (!target) {
				error(404, `Tag with ID ${targetTagId} not found`, { code: 'NOT_FOUND' });
			}

			await tx
				.insert(recipesToTags)
				.select(
					tx
						.select({
							recipeId: recipesToTags.recipeId,
							tagId: sql<number>`${targetTagId}::integer`.as('tag_id')
						})
						.from(recipesToTags)
						.where(eq(recipesToTags.tagId, id))
				)
				.onConflictDoNothing();
		}

		await tx.delete(recipesToTags).where(eq(recipesToTags.tagId, id));

		const [deleted] = await tx.delete(tags).where(eq(tags.id, id)).returning();

		if (!deleted) {
			error(404, `Tag with ID ${id} not found`, { code: 'NOT_FOUND' });
		}
	});
};
